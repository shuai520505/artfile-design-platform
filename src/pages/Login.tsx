import { useState, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, Lock, LogIn, AlertCircle, Eye, EyeOff } from 'lucide-react';
import { api, setAuth } from '../api';

interface LoginResponse {
  token?: string;
}

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [msg, setMsg] = useState<string | null>(null);
  const [msgType, setMsgType] = useState<'success' | 'error' | 'info'>('info');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const validateForm = useCallback(() => {
    if (!email.trim()) {
      setMsgType('error');
      setMsg('请输入邮箱地址');
      return false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setMsgType('error');
      setMsg('请输入有效的邮箱地址');
      return false;
    }
    if (!password || password.length < 6) {
      setMsgType('error');
      setMsg('密码至少需要6位字符');
      return false;
    }
    return true;
  }, [email, password]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;
    
    setLoading(true);
    setMsg(null);

    try {
      const data: LoginResponse = await api('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      if (data.token) {
        setAuth(data.token);
      }
      setMsgType('success');
      setMsg('登录成功！正在跳转...');
      
      setTimeout(() => {
        navigate('/dashboard');
      }, 1000);
    } catch (err) {
      const m = err instanceof Error ? err.message : '';
      let friendly = m;
      if (m.includes('Failed to fetch') || m.includes('网络')) {
        friendly = '网络不可用或后端未启动，请检查网络连接';
      } else if (m.includes('Invalid email or password') || m.includes('邮箱或密码错误')) {
        friendly = '邮箱或密码错误，请重试';
      }
      setMsgType('error');
      setMsg(friendly || '登录失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  // Demo login for testing
  const demoLogin = () => {
    setEmail('test@example.com');
    setPassword('123456');
    setMsgType('info');
    setMsg('已填充测试账号信息，点击登录按钮完成登录');
  };

  return (
    <div className="auth-page">
      <div className="card auth-card animate-fade-in">
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>🎨</div>
          <h1 className="auth-title">欢迎回来</h1>
           <p className="auth-subtitle">登录画档Artfile，继续你的创作之旅</p>
        </div>

        {/* Message */}
        {msg && (
          <div className={`notice notice--${msgType === 'success' ? 'success' : 'error'}`} style={{ position: 'relative', right: 0, top: 0, marginBottom: 20 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <AlertCircle size={18} />
              <span>{msg}</span>
            </div>
          </div>
        )}

        {/* Form */}
        <form onSubmit={submit} className="auth-form">
          {/* Email */}
          <div>
            <label htmlFor="email" className="label" style={{ display: 'block', marginBottom: '8px', color: 'var(--gray-700)', fontWeight: '500' }}>
              邮箱地址
            </label>
            <div style={{ position: 'relative' }}>
              <Mail size={20} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--gray-400)' }} />
              <input
                id="email"
                name="email"
                className="input"
                placeholder="请输入邮箱"
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                autoComplete="email"
                style={{ paddingLeft: '48px' }}
                disabled={loading}
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <label className="label" style={{ display: 'block', marginBottom: '8px', color: 'var(--gray-700)', fontWeight: '500' }}>
              密码
            </label>
            <div style={{ position: 'relative' }}>
              <Lock size={20} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--gray-400)' }} />
              <input
                className="input"
                placeholder="请输入密码"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={e => setPassword(e.target.value)}
                autoComplete="current-password"
                style={{ paddingLeft: '48px', paddingRight: '48px' }}
                disabled={loading}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  position: 'absolute',
                  right: '12px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  color: 'var(--gray-400)',
                  padding: 4,
                }}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {/* Remember & Forgot */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
              <input type="checkbox" style={{ width: 16, height: 16, accentColor: 'var(--primary)' }} />
              <span style={{ fontSize: 14, color: 'var(--gray-600)' }}>记住我</span>
            </label>
            <Link to="/forgot-password" style={{ fontSize: 14, color: 'var(--primary)' }}>
              忘记密码？
            </Link>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading}
            style={{ marginTop: '16px', padding: '14px' }}
          >
            {loading ? (
              <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                <span className="spinner" style={{ width: '20px', height: '20px', borderWidth: '2px' }}></span>
                登录中...
              </span>
            ) : (
              <>
                <LogIn size={20} />
                登录
              </>
            )}
          </button>
        </form>

        {/* Footer */}
        <div className="auth-footer">
          <p style={{ marginBottom: 12, fontSize: 13 }}>
            <span className="muted">还没有账号？</span>
            <Link to="/register" style={{ fontWeight: 600, marginLeft: 4 }}>立即注册</Link>
          </p>
          <div style={{ borderTop: '1px solid var(--gray-200)', paddingTop: 16, marginTop: 8 }}>
            <button
              type="button"
              className="btn-ghost"
              style={{ width: '100%', fontSize: 13, padding: '8px' }}
              onClick={demoLogin}
            >
              使用测试账号登录
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
