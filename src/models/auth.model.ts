import mongoose, { Document, Schema } from 'mongoose';
import { AuthUser } from '../types/auth.type';

const AuthUserSchema = new Schema(
  {
    email: { type: String, required: true, unique: true, trim: true, lowercase: true },
    username: { type: String, required: true, unique: true, trim: true },
    password: { type: String, required: true },
    profilePicture: { type: String, required: false },
    subscription_tier: { type: String, enum: ['Free', 'Pro'], default: 'Free' },
  },
  {
    timestamps: true,
  },
);

export interface IAuthUser extends AuthUser, Document {
  _id: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

export const AuthUserModel = mongoose.model<IAuthUser>('AuthUser', AuthUserSchema);