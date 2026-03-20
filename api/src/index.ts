import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';
import path from 'path';

import config from './config';
import { errorHandler } from './middleware/errorHandler';
import { authRoutes } from './routes/auth';
import { userRoutes } from './routes/users';
import { designerRoutes } from './routes/designers';
import { artworkRoutes } from './routes/artworks';
import { orderRoutes } from './routes/orders';
import { paymentRoutes } from './routes/payments';
import { reviewRoutes } from './routes/reviews';
import { uploadRoutes } from './routes/uploads';
import { notificationRoutes } from './routes/notifications';
import { reportRoutes } from './routes/reports';
import { adminRoutes } from './routes/admin';
import timeManagementRoutes from './routes/timeManagementRoutes';
import styleModelRoutes from './routes/styleModels';
import { creditRoutes } from './routes/credits';

dotenv.config();

const app = express();
const PORT = config.port;

// Rate limiting
const limiter = rateLimit({
  windowMs: config.security.rateLimitWindowMs,
  max: config.security.rateLimitMax,
  message: {
    success: false,
    error: 'Too many requests from this IP, please try again later.'
  },
  standardHeaders: true,
  legacyHeaders: false,
});

app.use(limiter);

// Security middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
      connectSrc: ["'self'"],
      fontSrc: ["'self'"],
      objectSrc: ["'none'"],
      mediaSrc: ["'self'"],
      frameSrc: ["'none'"],
    },
  },
}));

// CORS (dev: allow localhost variations)
app.use(cors({
  origin: (_origin, callback) => callback(null, true),
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
}));

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Logging
app.use(morgan('combined'));

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    success: true,
    message: '画档Artfile API服务运行正常',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: config.nodeEnv,
  });
});

// API documentation endpoint
app.get('/api/docs', (req, res) => {
  res.json({
    success: true,
    message: '画档Artfile API文档',
    version: '1.0.0',
    endpoints: {
      auth: '/api/auth',
      users: '/api/users',
      designers: '/api/designers',
      artworks: '/api/artworks',
      orders: '/api/orders',
      payments: '/api/payments',
      reviews: '/api/reviews',
      uploads: '/api/uploads',
      notifications: '/api/notifications',
      reports: '/api/reports',
      admin: '/api/admin',
      timeManagement: '/api/time-management',
      styleModels: '/api/style-models',
    },
  });
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/designers', designerRoutes);
app.use('/api/artworks', artworkRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/uploads', uploadRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/time-management', timeManagementRoutes);
app.use('/api/style-models', styleModelRoutes);
app.use('/api/credits', creditRoutes);

// Static file serving for uploads
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

app.get('/api/proxy/image', async (req, res) => {
  try {
    const raw = String(req.query.url || '');
    if (!raw || !(raw.startsWith('http://') || raw.startsWith('https://'))) {
      res.status(400).json({ success: false, error: 'invalid url' });
      return;
    }
    const u = new URL(raw);
    const allowed = new Set(['trae-api-sg.mchost.guru']);
    if (!allowed.has(u.hostname)) {
      res.status(400).json({ success: false, error: 'host not allowed' });
      return;
    }
    const upstream = await fetch(raw);
    if (!upstream.ok) {
      res.status(upstream.status).json({ success: false, error: 'upstream error' });
      return;
    }
    const type = upstream.headers.get('content-type') || 'image/jpeg';
    res.setHeader('Content-Type', type);
    res.setHeader('Cache-Control', 'no-store');
    const buf = Buffer.from(await upstream.arrayBuffer());
    res.status(200).send(buf);
  } catch (e) {
    res.status(500).json({ success: false, error: 'proxy failed' });
  }
});

app.get('/api/proxy/image/meta', async (req, res) => {
  try {
    const raw = String(req.query.url || '');
    if (!raw || !(raw.startsWith('http://') || raw.startsWith('https://'))) {
      res.status(400).json({ success: false, error: 'invalid url' });
      return;
    }
    const u = new URL(raw);
    const allowed = new Set(['trae-api-sg.mchost.guru']);
    if (!allowed.has(u.hostname)) {
      res.status(400).json({ success: false, error: 'host not allowed' });
      return;
    }
    let resp: any;
    try {
      resp = await fetch(raw, { method: 'HEAD' });
      if (!resp.ok) throw new Error('head not ok');
    } catch {
      resp = await fetch(raw, { method: 'GET' });
    }
    const type = resp.headers.get('content-type') || '';
    const len = Number(resp.headers.get('content-length') || '0');
    const lm = resp.headers.get('last-modified') || '';
    res.setHeader('Cache-Control', 'no-store');
    res.json({ success: true, data: { contentLength: len, contentType: type, lastModified: lm, status: resp.status } });
  } catch (e) {
    res.status(500).json({ success: false, error: 'meta failed' });
  }
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    error: 'API endpoint not found',
  });
});

// Global error handler
app.use(errorHandler);

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('SIGINT received, shutting down gracefully');
  process.exit(0);
});

app.listen(PORT, () => {
  console.log(`🚀 画档Artfile API服务器启动成功！`);
  console.log(`📡 运行在端口: ${PORT}`);
  console.log(`🌍 环境: ${config.nodeEnv}`);
  console.log(`🔗 健康检查: http://localhost:${PORT}/health`);
  console.log(`📚 API文档: http://localhost:${PORT}/api/docs`);
});

export default app;
