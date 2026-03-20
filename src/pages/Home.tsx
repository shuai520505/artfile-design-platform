import { Link } from 'react-router-dom';
import { Zap, Image, ArrowRight } from 'lucide-react';

export default function Home() {
  const features = [
    {
      icon: '🎨',
      title: 'AI作品生成',
      desc: '基于风格模型，一键生成独特的艺术作品。支持多种风格和参数调节。',
      color: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)'
    },
    {
      icon: '🎭',
      title: '风格模型训练',
      desc: '上传5-20张作品，训练专属风格模型，打造你的艺术品牌。',
      color: 'linear-gradient(135deg, #ec4899 0%, #f97316 100%)'
    },
    {
      icon: '⏰',
      title: '设计师档期管理',
      desc: '3D可视化时间轴，直观展示设计师可用时间，预约更便捷。',
      color: 'linear-gradient(135deg, #06b6d4 0%, #3b82f6 100%)'
    },
    {
      icon: '👥',
      title: 'C2C共创服务',
      desc: '连接创作者与需求方，约稿、协作、展示，一站式服务。',
      color: 'linear-gradient(135deg, #10b981 0%, #14b8a6 100%)'
    },
    {
      icon: '🛡️',
      title: '水印保护',
      desc: '上传作品自动添加预览水印，保护你的创作成果。',
      color: 'linear-gradient(135deg, #f59e0b 0%, #ef4444 100%)'
    },
    {
      icon: '📊',
      title: '数据分析',
      desc: '多维度分析作品数据，了解风格趋势，优化创作方向。',
      color: 'linear-gradient(135deg, #8b5cf6 0%, #6366f1 100%)'
    }
  ];

  const showcases = [
    {
      tag: 'AI生成',
      icon: '🎨',
      title: '二次元风格头像',
      desc: '使用自定义风格模型生成的二次元头像系列',
      gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
    },
    {
      tag: '档期管理',
      icon: '⏰',
      title: '设计师工作台',
      desc: '3D时间轴可视化展示设计师预约档期',
      gradient: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)'
    }
  ];

  return (
    <div className="home">
      {/* Hero Section */}
      <section className="hero">
        <h1 className="hero-title">
          让创作更简单
          <span className="gradient-text">画档Artfile C2C设计交易平台</span>
        </h1>
        <p className="hero-subtitle">
          AI辅助创作 · 风格模型训练 · 设计师约稿 · 共创展示平台
          <br />
          一站式解决你的创作需求
        </p>
        <div className="hero-actions">
          <Link to="/register" className="btn btn-primary" style={{ padding: '16px 32px', fontSize: '16px' }}>
            <Zap size={20} />
            立即开始创作
          </Link>
          <Link to="/artworks" className="btn" style={{ padding: '16px 32px', fontSize: '16px' }}>
            <Image size={20} />
            浏览作品
          </Link>
        </div>
      </section>

      {/* Features Section */}
      <section className="features">
        <h2 className="features-title">平台功能</h2>
        <p className="features-subtitle">六大核心功能，满足你的创作需求</p>
        <div className="feature-grid">
          {features.map((feature, index) => (
            <div
              key={index}
              className="card feature-card"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div
                className="feature-icon"
                style={{ background: feature.color }}
              >
                {feature.icon}
              </div>
              <h3 className="feature-title">{feature.title}</h3>
              <p className="feature-desc">{feature.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Showcase Section */}
      <section className="showcase">
        <h2 className="features-title">精选展示</h2>
        <p className="features-subtitle">平台创作案例，感受AI艺术的魅力</p>
        <div className="showcase-grid">
          {showcases.map((item, index) => (
            <div key={index} className="card showcase-card">
              <div
                className="showcase-image"
                style={{ background: item.gradient }}
              >
                {item.icon}
              </div>
              <div className="showcase-content">
                <span className="showcase-tag">{item.tag}</span>
                <h3 className="showcase-title">{item.title}</h3>
                <p className="showcase-desc">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section style={{ textAlign: 'center', padding: '60px 20px' }}>
        <div className="card" style={{ maxWidth: '600px', margin: '0 auto', background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.05) 0%, rgba(139, 92, 246, 0.05) 100%)' }}>
          <h2 style={{ fontSize: '24px', fontWeight: '700', color: 'var(--gray-800)', marginBottom: '12px' }}>
            准备好开始创作了吗？
          </h2>
          <p style={{ color: 'var(--gray-500)', marginBottom: '24px' }}>
            立即注册，体验AI创作的无限可能
          </p>
          <Link to="/register" className="btn btn-primary" style={{ padding: '14px 32px' }}>
            免费开始创作
            <ArrowRight size={18} style={{ marginLeft: '8px' }} />
          </Link>
        </div>
      </section>
    </div>
  );
}
