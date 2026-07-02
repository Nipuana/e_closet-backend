import { Request, Response } from 'express';
import z from 'zod';
import {
  ChangePasswordDto,
  CreateUserDto,
  ForgotPasswordDto,
  LoginUserDto,
  ResetPasswordDto,
  UpdateProfileDto,
  VerifyOtpDto,
} from '../dtos/auth.dtos';
import { AuthService } from '../services/auth.service';

const authService = new AuthService();

export class AuthController {
  async registerUser(req: Request, res: Response) {
    try {
      const parsedData = CreateUserDto.safeParse(req.body);
      if (!parsedData.success) {
        return res.status(400).json({ success: false, message: z.prettifyError(parsedData.error) });
      }

      const newUser = await authService.registerUser(parsedData.data);
      return res.status(201).json({ success: true, data: newUser, message: 'Registered successfully' });
    } catch (error: Error | any) {
      return res.status(error.statusCode || 500).json({ success: false, message: error.message || 'Internal Server Error' });
    }
  }

  async loginUser(req: Request, res: Response) {
    try {
      const parsedData = LoginUserDto.safeParse(req.body);
      if (!parsedData.success) {
        return res.status(400).json({ success: false, message: z.prettifyError(parsedData.error) });
      }

      const { token, user } = await authService.loginUser(parsedData.data);
      return res.status(200).json({ success: true, data: user, token, message: 'Login successful' });
    } catch (error: Error | any) {
      return res.status(error.statusCode || 500).json({ success: false, message: error.message || 'Internal Server Error' });
    }
  }

  async googleAuth(req: Request, res: Response) {
    try {
      const idToken = req.body?.idToken;
      if (!idToken || typeof idToken !== 'string') {
        return res.status(400).json({ success: false, message: 'idToken is required' });
      }

      const { token, user } = await authService.googleAuth(idToken);
      return res.status(200).json({ success: true, data: user, token, message: 'Login successful' });
    } catch (error: Error | any) {
      return res.status(error.statusCode || 500).json({ success: false, message: error.message || 'Internal Server Error' });
    }
  }

  async updateProfile(req: Request, res: Response) {
    try {
      // A new picture arrives as a multipart file; fold it into the payload.
      const profilePicture = req.file ? `/uploads/images/${req.file.filename}` : undefined;
      const parsedData = UpdateProfileDto.safeParse({ ...req.body, profilePicture });
      if (!parsedData.success) {
        return res.status(400).json({ success: false, message: z.prettifyError(parsedData.error) });
      }

      const updated = await authService.updateProfile(parsedData.data);
      return res.status(200).json({ success: true, data: updated, message: 'Profile updated' });
    } catch (error: Error | any) {
      return res.status(error.statusCode || 500).json({ success: false, message: error.message || 'Internal Server Error' });
    }
  }

  async changePassword(req: Request, res: Response) {
    try {
      const parsedData = ChangePasswordDto.safeParse(req.body);
      if (!parsedData.success) {
        return res.status(400).json({ success: false, message: z.prettifyError(parsedData.error) });
      }

      await authService.changePassword(parsedData.data);
      return res.status(200).json({ success: true, message: 'Password changed successfully' });
    } catch (error: Error | any) {
      return res.status(error.statusCode || 500).json({ success: false, message: error.message || 'Internal Server Error' });
    }
  }

  async forgotPassword(req: Request, res: Response) {
    try {
      const parsedData = ForgotPasswordDto.safeParse(req.body);
      if (!parsedData.success) {
        return res.status(400).json({ success: false, message: z.prettifyError(parsedData.error) });
      }

      const { message } = await authService.forgotPassword(parsedData.data);
      return res.status(200).json({ success: true, message });
    } catch (error: Error | any) {
      return res.status(error.statusCode || 500).json({ success: false, message: error.message || 'Internal Server Error' });
    }
  }

  async verifyOtp(req: Request, res: Response) {
    try {
      const parsedData = VerifyOtpDto.safeParse(req.body);
      if (!parsedData.success) {
        return res.status(400).json({ success: false, message: z.prettifyError(parsedData.error) });
      }

      const { resetToken } = await authService.verifyOtp(parsedData.data);
      return res.status(200).json({ success: true, token: resetToken, message: 'Code verified' });
    } catch (error: Error | any) {
      return res.status(error.statusCode || 500).json({ success: false, message: error.message || 'Internal Server Error' });
    }
  }

  async resetPassword(req: Request, res: Response) {
    try {
      const parsedData = ResetPasswordDto.safeParse(req.body);
      if (!parsedData.success) {
        return res.status(400).json({ success: false, message: z.prettifyError(parsedData.error) });
      }

      await authService.resetPassword(parsedData.data);
      return res.status(200).json({ success: true, message: 'Password reset successfully' });
    } catch (error: Error | any) {
      return res.status(error.statusCode || 500).json({ success: false, message: error.message || 'Internal Server Error' });
    }
  }
}
