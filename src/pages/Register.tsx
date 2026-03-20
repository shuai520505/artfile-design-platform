import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, Lock, User, UserPlus, AlertCircle } from 'lucide-react';
import { api, setAuth } from '../api';

interface RegisterResponse {
  token?: string;
}

export default function Register() {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState<'user' | 'designer'>('user');
  const [msg, setMsg] = useState<string | null>(null);
  const [msgType, setMsgType] = useState<'success' | 'error' | 'info'>('info');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMsg(null);

    try {
      if (!username.trim()) {
        setMsgType('error');
        setMsg('请输入用户名');
        setLoading(false);
        return;
      }
      if (username.length < 2 || username.length > 20) {
        setMsgType('error');
        setMsg('用户名需要在2-20个字符之间');
        setLoading(false);
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        setMsgType('error');
        setMsg('请输入有效的邮箱地址');
        setLoading(false);
        return;
      }
      if (!password || password.length < 6) {
        setMsgType('error');
        setMsg('密码至少需要6位字符');
        setLoading(false);
        return;
      }
      if (password !== confirmPassword) {
        setMsgType('error');
        setMsg('两次输入的密码不一致');
        setLoading(false);
        return;
      }

      const data: RegisterResponse = await api('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({ username, email, password, role }),
      });
      
      if (data.token) {
        setAuth(data.token);
      }
      setMsgType('success');
      setMsg('注册成功！正在跳转...');
      
      setTimeout(() => {
        navigate('/dashboard');
      }, 1000);
    } catch (err) {
      const m = err instanceof Error ? err.message : '';
      let friendly = m;
      if (m.includes('Failed to fetch') || m.includes('网络')) {
        friendly = '网络不可用或后端未启动，请检查网络连接';
      }
      if (m.includes('already exists') || m.includes('已存在')) {
        friendly = '该邮箱或用户名已被注册';
      }
      setMsgType('error');
      setMsg(friendly || '注册失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="card auth-card animate-fade-in">
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <div style={{ fontSize: '48px', marginBottom: '16px' }}>🎨</div>
           <h1 className="auth-title">加入画档Artfile</h1>
          <p className="auth-subtitle">创建账号，开启你的创作之旅</p>
        </div>

        {msg && (
          <div className={`notice notice--${msgType === 'success' ? 'success' : 'error'}`} style={{ position: 'relative', right: 0, top: 0, marginBottom: '20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <AlertCircle size={18} />
              <span>{msg}</span>
            </div>
          </div>
        )}

        <form onSubmit={submit} className="auth-form">
          <div>
            <label htmlFor="username" className="label" style={{ display: 'block', marginBottom: '8px', color: 'var(--gray-700)', fontWeight: '500' }}>
              用户名
            </label>
            <div style={{ position: 'relative' }}>
              <User size={20} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--gray-400)' }} />
              <input
                id="username"
                name="username"
                className="input"
                placeholder="设置用户名"
                value={username}
                onChange={e => setUsername(e.target.value)}
                style={{ paddingLeft: '48px' }}
              />
            </div>
          </div>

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
                value={email}
                onChange={e => setEmail(e.target.value)}
                style={{ paddingLeft: '48px' }}
              />
            </div>
          </div>

          <div>
            <label htmlFor="password" className="label" style={{ display: 'block', marginBottom: '8px', color: 'var(--gray-700)', fontWeight: '500' }}>
              密码
            </label>
            <div style={{ position: 'relative' }}>
              <Lock size={20} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--gray-400)' }} />
              <input
                id="password"
                name="password"
                className="input"
                placeholder="设置密码"
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                style={{ paddingLeft: '48px' }}
              />
            </div>
          </div>

          <div>
            <label htmlFor="confirmPassword" className="label" style={{ display: 'block', marginBottom: '8px', color: 'var(--gray-700)', fontWeight: '500' }}>
              确认密码
            </label>
            <div style={{ position: 'relative' }}>
              <Lock size={20} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--gray-400)' }} />
              <input
                id="confirmPassword"
                name="confirmPassword"
                className="input"
                placeholder="再次输入密码"
                type="password"
                value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)}
                style={{ paddingLeft: '48px' }}
              />
            </div>
          </div>

          <div>
            <label className="label" style={{ display: 'block', marginBottom: '8px', color: 'var(--gray-700)', fontWeight: '500' }}>
              注册为
            </label>
            <div style={{ display: 'flex', gap: '12px' }}>
              <button
                type="button"
                className={`btn ${role === 'user' ? 'btn-primary' : ''}`}
                style={{ flex: 1, padding: '12px' }}
                onClick={() => setRole('user')}
              >
                <User size={18} />
                我是用户
              </button>
              <button
                type="button"
                className={`btn ${role === 'designer' ? 'btn-primary' : ''}`}
                style={{ flex: 1, padding: '12px' }}
                onClick={() => setRole('designer')}
              >
                <User size={18} />
                我是设计师
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading}
            style={{ marginTop: '8px', padding: '14px' }}
          >
            {loading ? (
              <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                <span className="spinner" style={{ width: '20px', height: '20px', borderWidth: '2px' }}></span>
                注册中...
              </span>
            ) : (
              <>
                <UserPlus size={20} />
                立即注册
              </>
            )}
          </button>
        </form>

        <div className="auth-footer">
          已有账号？<Link to="/login">立即登录</Link>
        </div>
      </div>
    </div>
  );
}
