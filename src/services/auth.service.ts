import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { JWT_SECRET } from '../config/db_config';
import { HttpError } from '../errors/http-error';
import { AuthRepository } from '../repositories/auth.repository';
import { CreateUserDto, LoginUserDto } from '../dtos/auth.dtos';

const authRepository = new AuthRepository();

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
}