const dotenv = require('dotenv');

dotenv.config();

const parseTrustProxy = (val) => {
  if (val === undefined || val === '') return 1;
  if (val === 'true') return true;
  if (val === 'false') return false;
  const num = Number(val);
  return Number.isNaN(num) ? val : num;
};

const env = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  isProduction: process.env.NODE_ENV === 'production',
  trustProxy: parseTrustProxy(process.env.TRUST_PROXY),
  mongodbUri: process.env.MONGODB_URI || '',
  useInMemoryDb: process.env.USE_IN_MEMORY_DB === 'true',
  jwtSecret:
    process.env.JWT_SECRET ||
    (process.env.NODE_ENV === 'production'
      ? ''
      : 'dev-only-secret-change-in-production-min-32-chars'),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '12h',
  corsOrigins: [
    ...(process.env.CORS_ORIGIN || 'http://localhost:5173')
      .split(',')
      .map((origin) => origin.trim())
      .filter(Boolean),
    ...(process.env.VERCEL_URL ? [`https://${process.env.VERCEL_URL}`] : []),
    ...(process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? [`https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`]
      : []),
  ],
  ipinfoToken: process.env.IPINFO_TOKEN || '',
  vpnapiKey: process.env.VPNAPI_KEY || '',
  dataRetentionDays: Number(process.env.DATA_RETENTION_DAYS) || 90,
};

if (env.isProduction && !env.jwtSecret) {
  throw new Error('JWT_SECRET environment variable must be set in production.');
}

module.exports = env;
