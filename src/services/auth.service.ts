import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { OAuth2Client } from 'google-auth-library';
import { GOOGLE_CLIENT_ID, JWT_SECRET, OTP_TTL_MINUTES } from '../config/db_config';
import { HttpError } from '../errors/http-error';
import { AuthRepository } from '../repositories/auth.repository';
import {
  ChangePasswordDto,
  CreateUserDto,
  ForgotPasswordDto,
  LoginUserDto,
  ResetPasswordDto,
  UpdateProfileDto,
  VerifyOtpDto,
} from '../dtos/auth.dtos';
import { sendOtpEmail } from '../utils/mailer';

const authRepository = new AuthRepository();
const googleClient = new OAuth2Client(GOOGLE_CLIENT_ID);

// A reset token is only valid for the reset-password step; the `purpose` claim
// stops ordinary login tokens from being replayed against that endpoint.
const RESET_TOKEN_PURPOSE = 'password_reset';
const MAX_OTP_ATTEMPTS = 5;

export class AuthService {
  async registerUser(data: CreateUserDto) {
    const emailExists = await authRepository.getUserByEmail(data.email.toLowerCase());
    if (emailExists) {
      throw new HttpError(409, 'Email already registered');
    }

    const usernameExists = await authRepository.getUserByUsername(data.username);
    if (usernameExists) {
      throw new HttpError(409, 'Username already exists');
    }

    const hashedPassword = await bcrypt.hash(data.password, 10);
    const user = await authRepository.createUser({
      email: data.email.toLowerCase(),
      username: data.username,
      password: hashedPassword,
      profilePicture: data.profilePicture,
    });

    return user;
  }

  async loginUser(data: LoginUserDto) {
    const identifier = data.identifier.trim();
    const user = await authRepository.getUserByIdentifier(identifier);

    if (!user) {
      throw new HttpError(404, 'User not found');
    }

    // Ensure subscription_tier is set to Free if missing
    if (!user.subscription_tier) {
      // set default and persist
      // eslint-disable-next-line @typescript-eslint/ban-ts-comment
      // @ts-ignore
      user.subscription_tier = 'Free';
      await user.save();
    }

    const validPassword = await bcrypt.compare(data.password, user.password);
    if (!validPassword) {
      throw new HttpError(401, 'Invalid password');
    }

    const token = jwt.sign(
      {
        id: user._id,
        email: user.email,
        username: user.username,
      },
      JWT_SECRET,
      { expiresIn: '30d' },
    );

    return { token, user };
  }

  async googleAuth(idToken: string) {
    if (!GOOGLE_CLIENT_ID) {
      throw new HttpError(500, 'Google sign-in is not configured on the server');
    }

    let payload;
    try {
      const ticket = await googleClient.verifyIdToken({ idToken, audience: GOOGLE_CLIENT_ID });
      payload = ticket.getPayload();
    } catch (err: any) {
      // Surface the real reason (e.g. audience mismatch, expired) in the server log.
      console.error('[googleAuth] verifyIdToken failed. Configured audience:', GOOGLE_CLIENT_ID, '| error:', err?.message || err);
      throw new HttpError(401, 'Invalid Google token');
    }

    if (!payload || !payload.email) {
      throw new HttpError(401, 'Google account has no email');
    }

    const email = payload.email.toLowerCase();
    let user = await authRepository.getUserByEmail(email);

    // First time in with this Google account → provision a local user. Google
    // handles auth, so we just store a random password to satisfy the schema.
    if (!user) {
      const base = (payload.name || email.split('@')[0])
        .replace(/[^a-zA-Z0-9]/g, '')
        .slice(0, 20) || 'user';
      let username = base;
      let suffix = 1;
      while (await authRepository.getUserByUsername(username)) {
        username = `${base}${suffix++}`;
      }

      const randomPassword = await bcrypt.hash(crypto.randomUUID(), 10);
      user = await authRepository.createUser({
        email,
        username,
        password: randomPassword,
        profilePicture: payload.picture,
      });
    }

    const token = jwt.sign(
      { id: user._id, email: user.email, username: user.username },
      JWT_SECRET,
      { expiresIn: '30d' },
    );

    return { token, user };
  }

  async updateProfile(data: UpdateProfileDto) {
    const user = await authRepository.getUserById(data.user_id);
    if (!user) {
      throw new HttpError(404, 'User not found');
    }

    const update: Record<string, string> = {};

    if (data.username && data.username !== user.username) {
      const usernameExists = await authRepository.getUserByUsername(data.username);
      if (usernameExists && usernameExists._id.toString() !== data.user_id) {
        throw new HttpError(409, 'Username already exists');
      }
      update.username = data.username;
    }

    if (data.profilePicture) {
      update.profilePicture = data.profilePicture;
    }

    const updated = await authRepository.updateUser(data.user_id, update);
    return updated;
  }

  async changePassword(data: ChangePasswordDto) {
    const user = await authRepository.getUserById(data.user_id);
    if (!user) {
      throw new HttpError(404, 'User not found');
    }

    const validPassword = await bcrypt.compare(data.currentPassword, user.password);
    if (!validPassword) {
      throw new HttpError(401, 'Current password is incorrect');
    }

    const hashedPassword = await bcrypt.hash(data.newPassword, 10);
    await authRepository.updateUser(data.user_id, { password: hashedPassword });
    return true;
  }

  /**
   * Step 1 — email a 6-digit OTP. Responds the same way whether or not the
   * email exists so the endpoint can't be used to enumerate accounts.
   */
  async forgotPassword(data: ForgotPasswordDto) {
    const email = data.email.toLowerCase();
    const user = await authRepository.getUserByEmail(email);

    if (user) {
      // Cryptographically strong 6-digit code (000000–999999).
      const otp = (crypto.randomInt(0, 1_000_000)).toString().padStart(6, '0');
      const otpHash = await bcrypt.hash(otp, 10);
      const expiresAt = new Date(Date.now() + OTP_TTL_MINUTES * 60 * 1000);

      await authRepository.upsertOtp(email, otpHash, expiresAt);
      await sendOtpEmail(email, otp);
    }

    return { message: 'If an account exists for that email, a verification code has been sent.' };
  }

  /**
   * Step 2 — validate the OTP and, on success, hand back a short-lived reset
   * token the client passes to resetPassword.
   */
  async verifyOtp(data: VerifyOtpDto) {
    const email = data.email.toLowerCase();
    const record = await authRepository.getOtpByEmail(email);

    if (!record || record.expiresAt.getTime() < Date.now()) {
      throw new HttpError(400, 'Invalid or expired verification code');
    }

    if (record.attempts >= MAX_OTP_ATTEMPTS) {
      await authRepository.deleteOtp(email);
      throw new HttpError(429, 'Too many attempts. Please request a new code.');
    }

    const matches = await bcrypt.compare(data.otp, record.otpHash);
    if (!matches) {
      await authRepository.incrementOtpAttempts(email);
      throw new HttpError(400, 'Invalid or expired verification code');
    }

    // Consume the OTP so it can't be reused.
    await authRepository.deleteOtp(email);

    const resetToken = jwt.sign(
      { email, purpose: RESET_TOKEN_PURPOSE },
      JWT_SECRET,
      { expiresIn: `${OTP_TTL_MINUTES}m` },
    );

    return { resetToken };
  }

  /** Step 3 — set the new password using the token from verifyOtp. */
  async resetPassword(data: ResetPasswordDto) {
    let payload: { email?: string; purpose?: string };
    try {
      payload = jwt.verify(data.token, JWT_SECRET) as typeof payload;
    } catch {
      throw new HttpError(401, 'Invalid or expired reset token');
    }

    if (payload.purpose !== RESET_TOKEN_PURPOSE || !payload.email) {
      throw new HttpError(401, 'Invalid reset token');
    }

    const hashedPassword = await bcrypt.hash(data.new_password, 10);
    const updated = await authRepository.updatePasswordByEmail(payload.email, hashedPassword);
    if (!updated) {
      throw new HttpError(404, 'User not found');
    }

    return true;
  }
}
