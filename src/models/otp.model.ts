import mongoose, { Document, Schema } from 'mongoose';

// Stores a single active password-reset code per email. The OTP itself is never
// persisted in plain text — only its bcrypt hash — and the document is removed
// automatically once it expires via the TTL index below.
const PasswordResetOtpSchema = new Schema(
  {
    email: { type: String, required: true, index: true, trim: true, lowercase: true },
    otpHash: { type: String, required: true },
    expiresAt: { type: Date, required: true },
    attempts: { type: Number, default: 0 },
  },
  { timestamps: true },
);

// TTL index: Mongo purges the document shortly after `expiresAt` passes.
PasswordResetOtpSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export interface IPasswordResetOtp extends Document {
  _id: mongoose.Types.ObjectId;
  email: string;
  otpHash: string;
  expiresAt: Date;
  attempts: number;
  createdAt: Date;
  updatedAt: Date;
}

export const PasswordResetOtpModel = mongoose.model<IPasswordResetOtp>(
  'PasswordResetOtp',
  PasswordResetOtpSchema,
);
