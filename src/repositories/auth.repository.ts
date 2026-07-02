import { AuthUserModel, IAuthUser } from '../models/auth.model';
import { IPasswordResetOtp, PasswordResetOtpModel } from '../models/otp.model';

export class AuthRepository {
  async createUser(data: Partial<IAuthUser>): Promise<IAuthUser> {
    const user = new AuthUserModel(data);
    await user.save();
    return user;
  }

  async getUserByEmail(email: string): Promise<IAuthUser | null> {
    return AuthUserModel.findOne({ email });
  }

  async getUserByUsername(username: string): Promise<IAuthUser | null> {
    return AuthUserModel.findOne({ username });
  }

  async getUserByIdentifier(identifier: string): Promise<IAuthUser | null> {
    return AuthUserModel.findOne({
      $or: [{ email: identifier.toLowerCase() }, { username: identifier }],
    });
  }

  async getUserById(id: string): Promise<IAuthUser | null> {
    return AuthUserModel.findById(id);
  }

  async updateUser(id: string, data: Partial<IAuthUser>): Promise<IAuthUser | null> {
    return AuthUserModel.findByIdAndUpdate(id, data, { new: true });
  }

  async updatePasswordByEmail(email: string, hashedPassword: string): Promise<IAuthUser | null> {
    return AuthUserModel.findOneAndUpdate(
      { email: email.toLowerCase() },
      { password: hashedPassword },
      { new: true },
    );
  }

  // ── Password-reset OTPs ──────────────────────────────────────────────────

  /** Replace any existing OTP for the email with a fresh one (one active code). */
  async upsertOtp(email: string, otpHash: string, expiresAt: Date): Promise<IPasswordResetOtp> {
    return PasswordResetOtpModel.findOneAndUpdate(
      { email: email.toLowerCase() },
      { otpHash, expiresAt, attempts: 0 },
      { new: true, upsert: true, setDefaultsOnInsert: true },
    );
  }

  async getOtpByEmail(email: string): Promise<IPasswordResetOtp | null> {
    return PasswordResetOtpModel.findOne({ email: email.toLowerCase() });
  }

  async incrementOtpAttempts(email: string): Promise<void> {
    await PasswordResetOtpModel.updateOne({ email: email.toLowerCase() }, { $inc: { attempts: 1 } });
  }

  async deleteOtp(email: string): Promise<void> {
    await PasswordResetOtpModel.deleteOne({ email: email.toLowerCase() });
  }
}
