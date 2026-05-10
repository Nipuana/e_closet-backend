import z from 'zod';

export const CreateUserDto = z.object({
  email: z.email(),
  username: z.string().min(3),
  password: z.string().min(6),
  confirmPassword: z.string().min(6),
  profilePicture: z.string().optional(),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Password and Confirm Password do not match',
  path: ['confirmPassword'],
});

export type CreateUserDto = z.infer<typeof CreateUserDto>;

export const LoginUserDto = z.object({
  identifier: z.string().min(1, 'Email or username is required'),
  password: z.string().min(6),
});

export type LoginUserDto = z.infer<typeof LoginUserDto>;

export const UpdateProfileDto = z.object({
  user_id: z.string().min(1, 'user_id is required'),
  username: z.string().min(3).optional(),
  // Email is intentionally immutable and cannot be updated via this endpoint.
  // Populated by the upload middleware when a new picture is sent.
  profilePicture: z.string().optional(),
});

export type UpdateProfileDto = z.infer<typeof UpdateProfileDto>;

export const ChangePasswordDto = z.object({
  user_id: z.string().min(1, 'user_id is required'),
  currentPassword: z.string().min(6),
  newPassword: z.string().min(6),
});

export type ChangePasswordDto = z.infer<typeof ChangePasswordDto>;

export const ForgotPasswordDto = z.object({
  email: z.email(),
});

export type ForgotPasswordDto = z.infer<typeof ForgotPasswordDto>;

export const VerifyOtpDto = z.object({
  email: z.email(),
  otp: z.string().regex(/^\d{6}$/, 'OTP must be a 6-digit code'),
});

export type VerifyOtpDto = z.infer<typeof VerifyOtpDto>;

export const ResetPasswordDto = z.object({
  token: z.string().min(1, 'Reset token is required'),
  new_password: z.string().min(6),
});

export type ResetPasswordDto = z.infer<typeof ResetPasswordDto>;
