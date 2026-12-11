import 'dotenv/config';

for (const key of ['MONGO_URI', 'JWT_SECRET']) {
  if (!process.env[key]) {
    console.error(`Missing required environment variable: ${key}`);
    process.exit(1);
  }
}
if (process.env.JWT_SECRET.length < 32) {
  console.error('JWT_SECRET must be at least 32 characters long');
  process.exit(1);
}

const storeTimezone = process.env.STORE_TIMEZONE || 'UTC';
try {
  new Intl.DateTimeFormat('en', { timeZone: storeTimezone });
} catch {
  console.error(`STORE_TIMEZONE "${storeTimezone}" is not a valid timezone (example: Asia/Colombo)`);
  process.exit(1);
}

export const env = {
  trustProxy: Number(process.env.TRUST_PROXY) || 1,
  storeTimezone,
  isProd: process.env.NODE_ENV === 'production',
  port: Number(process.env.PORT) || 5000,
  mongoUri: process.env.MONGO_URI,
  jwtSecret: process.env.JWT_SECRET,
  clientUrls: (process.env.CLIENT_URL || 'http://localhost:5173').split(',').map((s) => s.trim()),
  cookieSameSite: process.env.COOKIE_SAMESITE || 'lax',
  allowMockPayments: process.env.ALLOW_MOCK_PAYMENTS === 'true',
  // Email (Resend). Without a key, emails are skipped and only logged.
  resendApiKey: process.env.RESEND_API_KEY || '',
  emailFrom: process.env.EMAIL_FROM || 'Oceanic Treasures <onboarding@resend.dev>',
  emailReplyTo: process.env.EMAIL_REPLY_TO || '',
  // Public address of the shop, used for links inside emails
  siteUrl: (process.env.SITE_URL || (process.env.CLIENT_URL || 'http://localhost:5173').split(',')[0]).trim().replace(/\/$/, ''),
};