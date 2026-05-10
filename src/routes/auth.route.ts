import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import { AuthController } from '../controllers/auth.controller';

const router = Router();
const authController = new AuthController();

const uploadDir = path.join(process.cwd(), 'uploads', 'images');
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`),
});
const upload = multer({ storage, limits: { fileSize: 10 * 1024 * 1024 } });

router.post('/register', authController.registerUser);
router.post('/login', authController.loginUser);
router.post('/google', authController.googleAuth);
router.put('/update-profile', upload.single('profile_picture'), authController.updateProfile);
router.post('/change-password', authController.changePassword);
router.post('/forgot-password', authController.forgotPassword);
router.post('/verify-otp', authController.verifyOtp);
router.post('/reset-password', authController.resetPassword);

export default router;
