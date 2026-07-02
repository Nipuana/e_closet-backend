import { Request, Response } from 'express';
import z from 'zod';
import { CreateUserDto, LoginUserDto } from '../dtos/auth.dtos';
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
}