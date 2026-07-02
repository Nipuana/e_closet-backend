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