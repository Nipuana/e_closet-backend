import dotenv from 'dotenv';

dotenv.config({ override: true });

export const PORT: number = process.env.PORT ? parseInt(process.env.PORT, 10) : 5000;
export const MONGO_URI: string = process.env.MONGO_URI || 'mongodb://localhost:27017/e_closet_backend';
export const JWT_SECRET: string = process.env.JWT_SECRET || 'e-closet-secret';
// OAuth 2.0 Web client ID from Google Cloud Console. The mobile app must use
// this same value as its `serverClientId` so the ID token's audience matches.
export const GOOGLE_CLIENT_ID: string = process.env.GOOGLE_CLIENT_ID || '';

// ─────────────────────────────────────────────
// SMTP (password-reset OTP emails)
// ─────────────────────────────────────────────
// For Gmail use host smtp.gmail.com, port 587, SMTP_USER = your address and
// SMTP_PASS = a 16-char App Password (not your normal password). When these are
// blank the mailer logs the OTP to the server console instead of sending it,
// which keeps local development working without credentials.
export const SMTP_HOST: string = process.env.SMTP_HOST || '';
export const SMTP_PORT: number = process.env.SMTP_PORT ? parseInt(process.env.SMTP_PORT, 10) : 587;
export const SMTP_USER: string = process.env.SMTP_USER || '';
export const SMTP_PASS: string = process.env.SMTP_PASS || '';
export const SMTP_FROM: string = process.env.SMTP_FROM || 'E-Closet <no-reply@e-closet.app>';

// How long a password-reset OTP stays valid, in minutes.
export const OTP_TTL_MINUTES: number = process.env.OTP_TTL_MINUTES
  ? parseInt(process.env.OTP_TTL_MINUTES, 10)
  : 10;