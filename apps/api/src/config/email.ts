import nodemailer from 'nodemailer';

function getConfig() {
  const host = process.env.SMTP_HOST || 'smtp.ethereal.email';
  const port = parseInt(process.env.SMTP_PORT || '587', 10);
  const user = process.env.SMTP_USER || '';
  const pass = process.env.SMTP_PASS || '';
  const from = process.env.SMTP_FROM || 'noreply@ondemand.local';
  return {
    host,
    port,
    secure: port === 465,
    from,
    auth: user && pass ? { user, pass } : undefined,
  };
}

let cachedTransporter: nodemailer.Transporter | null = null;

function createTransporter(): nodemailer.Transporter {
  const config = getConfig();
  const useGmail = config.host.includes('gmail.com');
  if (useGmail && config.auth) {
    return nodemailer.createTransport({
      service: 'gmail',
      auth: config.auth as { user: string; pass: string },
      tls: { rejectUnauthorized: process.env.NODE_ENV === 'production' },
    } as nodemailer.TransportOptions);
  }
  return nodemailer.createTransport({
    host: config.host,
    port: config.port,
    secure: config.port === 465,
    auth: config.auth,
    tls: { rejectUnauthorized: process.env.NODE_ENV === 'production' },
  });
}

export function getTransporter(): nodemailer.Transporter {
  if (!cachedTransporter) {
    cachedTransporter = createTransporter();
  }
  return cachedTransporter;
}

export function getEmailFrom(): string {
  return getConfig().from;
}

export async function verifyEmailTransport(): Promise<void> {
  const config = getConfig();
  if (!config.auth) {
    console.warn('SMTP_USER/SMTP_PASS not set — email sending will fail. Set them in .env');
    return;
  }
  try {
    const transporter = getTransporter();
    await transporter.verify();
    console.log('Email transport is ready.');
  } catch (err) {
    const msg = (err as Error).message;
    console.error('Email transport verify failed:', msg);
    console.error('For Gmail: use an App Password (Google Account → Security → 2-Step Verification → App passwords), not your normal password.');
    console.error('Check SMTP_HOST matches your provider (e.g. smtp.gmail.com for Gmail).');
  }
}
