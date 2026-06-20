import nodemailer, { Transporter } from 'nodemailer';
import { OTP_TTL_MINUTES, SMTP_FROM, SMTP_HOST, SMTP_PASS, SMTP_PORT, SMTP_USER } from '../config/db_config';

// A single reusable transport. Built lazily so the app boots fine without SMTP
// credentials (e.g. during local development or tests).
let transporter: Transporter | null = null;

const isConfigured = (): boolean => Boolean(SMTP_HOST && SMTP_USER && SMTP_PASS);

const getTransporter = (): Transporter | null => {
  if (!isConfigured()) return null;
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: SMTP_HOST,
      port: SMTP_PORT,
      secure: SMTP_PORT === 465, // 465 = implicit TLS; 587 = STARTTLS
      auth: { user: SMTP_USER, pass: SMTP_PASS },
    });
  }
  return transporter;
};

const buildHtml = (otp: string): string => `
  <div style="font-family: -apple-system, Segoe UI, Roboto, Helvetica, Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 32px 24px; color: #2b2622;">
    <h2 style="margin: 0 0 8px; font-weight: 600;">Reset your password</h2>
    <p style="margin: 0 0 24px; color: #6b6259; font-size: 14px;">
      Use the verification code below to reset your E-Closet password. It expires in ${OTP_TTL_MINUTES} minutes.
    </p>
    <div style="font-size: 34px; font-weight: 700; letter-spacing: 10px; text-align: center; padding: 20px 0; background: #f5f1ec; border-radius: 12px; color: #2b2622;">
      ${otp}
    </div>
    <p style="margin: 24px 0 0; color: #9a9088; font-size: 12px;">
      If you didn't request this, you can safely ignore this email — your password won't change.
    </p>
  </div>
`;

/**
 * Send a password-reset OTP to the given address. When SMTP isn't configured
 * the code is logged to the server console so the flow is still testable.
 */
export const sendOtpEmail = async (to: string, otp: string): Promise<void> => {
  const mailer = getTransporter();

  if (!mailer) {
    console.warn(`[mailer] SMTP not configured — password-reset OTP for ${to} is: ${otp}`);
    return;
  }

  await mailer.sendMail({
    from: SMTP_FROM,
    to,
    subject: 'Your E-Closet password reset code',
    text: `Your E-Closet password reset code is ${otp}. It expires in ${OTP_TTL_MINUTES} minutes.`,
    html: buildHtml(otp),
  });
};
