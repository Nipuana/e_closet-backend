import { AuthUserModel, IAuthUser } from '../models/auth.model';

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
}