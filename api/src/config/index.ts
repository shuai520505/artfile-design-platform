import dotenv from 'dotenv';

dotenv.config();

export const config = {
  port: process.env.PORT ?? 3003,
  nodeEnv: process.env.NODE_ENV || 'development',
  
  // Supabase
  supabase: {
    url: process.env.SUPABASE_URL || '',
    anonKey: process.env.SUPABASE_ANON_KEY || '',
    serviceKey: process.env.SUPABASE_SERVICE_KEY || '',
  },

  // JWT
  jwt: {
    secret: process.env.JWT_SECRET || 'your-secret-key-change-in-production',
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
    refreshSecret: process.env.JWT_REFRESH_SECRET || 'your-refresh-secret-key',
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '30d',
  },

  // Email
  email: {
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.EMAIL_PORT || '587'),
    secure: process.env.EMAIL_SECURE === 'true',
    user: process.env.EMAIL_USER || '',
    password: process.env.EMAIL_PASSWORD || '',
    from: process.env.EMAIL_FROM || 'noreply@jumeng.com',
  },

  // File Upload
  upload: {
    maxSize: parseInt(process.env.MAX_FILE_SIZE || '10485760'), // 10MB
    allowedTypes: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
    uploadDir: process.env.UPLOAD_DIR || 'uploads',
  },

  // Platform Settings
  platform: {
    name: process.env.PLATFORM_NAME || '画档Artfile',
    commissionRate: parseFloat(process.env.PLATFORM_COMMISSION_RATE || '0.10'),
    maxRevisions: parseInt(process.env.MAX_REVISIONS_DEFAULT || '2'),
    orderAutoCancelHours: parseInt(process.env.ORDER_AUTO_CANCEL_HOURS || '24'),
    designerCertificationFee: parseInt(process.env.DESIGNER_CERTIFICATION_FEE || '299'),
    minWithdrawalAmount: parseInt(process.env.MIN_WITHDRAWAL_AMOUNT || '100'),
  },

  // Security
  security: {
    bcryptRounds: parseInt(process.env.BCRYPT_ROUNDS || '12'),
    rateLimitWindowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000'), // 15 minutes
    rateLimitMax: parseInt(process.env.RATE_LIMIT_MAX || '100'),
    corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:4173',
  },

  // AI Content Check
  ai: {
    contentCheckEnabled: process.env.AI_CONTENT_CHECK_ENABLED === 'true',
    apiKey: process.env.AI_API_KEY || '',
    apiUrl: process.env.AI_API_URL || '',
  },

  // Copyright Protection
  copyright: {
    protectionEnabled: process.env.COPYRIGHT_PROTECTION_ENABLED === 'true',
    blockchainApiKey: process.env.BLOCKCHAIN_API_KEY || '',
    blockchainApiUrl: process.env.BLOCKCHAIN_API_URL || '',
  },

  // Payment
  payment: {
    wechatAppId: process.env.WECHAT_APP_ID || '',
    wechatAppSecret: process.env.WECHAT_APP_SECRET || '',
    wechatMchId: process.env.WECHAT_MCH_ID || '',
    wechatApiKey: process.env.WECHAT_API_KEY || '',
    alipayAppId: process.env.ALIPAY_APP_ID || '',
    alipayPrivateKey: process.env.ALIPAY_PRIVATE_KEY || '',
    alipayPublicKey: process.env.ALIPAY_PUBLIC_KEY || '',
  },
};

export default config;
