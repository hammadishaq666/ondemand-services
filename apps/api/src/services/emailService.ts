import { getTransporter, getEmailFrom } from '../config/email';

const OTP_EXPIRY_MINUTES = 10;
const APP_NAME = process.env.APP_NAME || 'OnDemand Service';

export async function sendVerificationOtp(email: string, otp: string): Promise<void> {
  const transporter = getTransporter();
  const from = getEmailFrom();
  try {
    await transporter.sendMail({
      from,
      to: email,
      subject: `Your ${APP_NAME} verification code`,
      text: `Your verification code is: ${otp}. It expires in ${OTP_EXPIRY_MINUTES} minutes. Do not share this code.`,
      html: `
      <p>Your verification code is: <strong>${otp}</strong>.</p>
      <p>It expires in ${OTP_EXPIRY_MINUTES} minutes. Do not share this code with anyone.</p>
      <p>If you didn't request this, you can ignore this email.</p>
    `,
    });
    if (process.env.NODE_ENV === 'development') {
      console.log('Verification email sent to', email);
    }
  } catch (err) {
    const message = (err as Error).message;
    console.error('Send mail failed:', message);
    const appError = new Error(
      'Email could not be sent. Check SMTP settings (SMTP_HOST must match your provider).'
    ) as Error & { statusCode?: number };
    appError.statusCode = 502;
    throw appError;
  }
}
