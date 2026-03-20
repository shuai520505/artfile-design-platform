const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');

const app = express();
const PORT = 3003;
const JWT_SECRET = 'test-secret-key';

// 模拟用户数据
const users = new Map();
users.set('test@example.com', {
  id: '1',
  email: 'test@example.com',
  username: '测试用户',
  password: '123456', // 简单演示
  role: 'user',
  created_at: new Date().toISOString()
});

// 中间件
app.use(cors());
app.use(express.json());

// 模拟数据库
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// 生成token
function generateToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
}

// 路由：健康检查
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// 路由：注册
app.post('/api/auth/register', async (req, res) => {
  await delay(500);
  const { email, username, password, role = 'user' } = req.body;
  
  if (!email || !username || !password) {
    return res.status(400).json({ success: false, error: '缺少必要参数' });
  }
  
  if (users.has(email)) {
    return res.status(400).json({ success: false, error: '该邮箱已被注册' });
  }
  
  const user = {
    id: String(users.size + 1),
    email,
    username,
    password,
    role,
    created_at: new Date().toISOString()
  };
  
  users.set(email, user);
  const token = generateToken(user);
  
  res.json({ 
    success: true, 
    data: { token, user: { id: user.id, email: user.email, username: user.username, role: user.role } } 
  });
});

// 路由：登录
app.post('/api/auth/login', async (req, res) => {
  await delay(500);
  const { email, password } = req.body;
  
  const user = users.get(email);
  if (!user || user.password !== password) {
    return res.status(401).json({ success: false, error: '邮箱或密码错误' });
  }
  
  const token = generateToken(user);
  res.json({ 
    success: true, 
    data: { token, user: { id: user.id, email: user.email, username: user.username, role: user.role } } 
  });
});

// 路由：获取用户信息
app.get('/api/auth/profile', async (req, res) => {
  await delay(300);
  const authHeader = req.headers.authorization;
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, error: '未登录' });
  }
  
  try {
    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, JWT_SECRET);
    res.json({ success: true, user: decoded });
  } catch (e) {
    res.status(401).json({ success: false, error: '无效的token' });
  }
});

// 路由：通知
app.get('/api/notifications', (req, res) => {
  res.json({ success: true, message: '欢迎使用画档Artfile！开始你的创作之旅吧。' });
});

// 路由：创建约稿
app.post('/api/orders', (req, res) => {
  res.json({ success: true, message: '约稿创建成功（模拟）' });
});

// 路由：风格模型列表
app.get('/api/style-models/discover', (req, res) => {
  res.json({ 
    success: true, 
    styleModels: [
      { id: '1', name: '二次元风格', description: '日系二次元风格模型', modelType: 'stable_diffusion', isPublic: true },
      { id: '2', name: '国风水墨', description: '中国传统水墨风格', modelType: 'stable_diffusion', isPublic: true },
      { id: '3', name: '油画质感', description: '西方油画风格', modelType: 'midjourney', isPublic: true }
    ] 
  });
});

// 路由：风格模型生成（模拟）
app.post('/api/style-models/generate', (req, res) => {
  setTimeout(() => {
    res.json({ 
      success: true, 
      generatedArtworks: [
        { url: 'https://picsum.photos/seed/art1/512/512' },
        { url: 'https://picsum.photos/seed/art2/512/512' },
        { url: 'https://picsum.photos/seed/art3/512/512' }
      ] 
    });
  }, 2000);
});

// 路由：创建风格模型
app.post('/api/style-models', (req, res) => {
  res.json({ success: true, message: '风格模型训练任务已提交' });
});

// 路由：图片上传（模拟）
app.post('/api/uploads/image', (req, res) => {
  res.json({ 
    success: true, 
    data: { file_url: 'https://picsum.photos/seed/upload/800/600' },
    watermark_url: 'https://picsum.photos/seed/watermark/800/600'
  });
});

// 路由：作品列表
app.get('/api/artworks', (req, res) => {
  res.json({
    success: true,
    artworks: [
      { id: '1', title: '春日风景', author: '画家小王', type: 'illustration', url: 'https://picsum.photos/seed/art1/400/300', created_at: new Date().toISOString() },
      { id: '2', title: '城市夜景', author: '设计师小李', type: 'design', url: 'https://picsum.photos/seed/art2/400/300', created_at: new Date().toISOString() },
      { id: '3', title: '卡通人物', author: '画师小张', type: 'anime', url: 'https://picsum.photos/seed/art3/400/300', created_at: new Date().toISOString() }
    ]
  });
});

app.listen(PORT, () => {
  console.log(`\n🎨 画档Artfile Mock API 服务器已启动`);
  console.log(`📡 地址: http://localhost:${PORT}`);
  console.log(`\n测试账号: test@example.com / 123456`);
  console.log(`\n按 Ctrl+C 停止服务器\n`);
});
