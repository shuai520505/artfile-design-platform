import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, getApiBase } from '../api';

export default function Dashboard() {
  const [profile, setProfile] = useState<any | null>(null);
  const [notifMsg, setNotifMsg] = useState<string>('');
  const [orderMsg, setOrderMsg] = useState<string>('');
  const [uploadMsg, setUploadMsg] = useState<string>('');
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [credits, setCredits] = useState<number>(0);

  useEffect(() => {
    api('/api/auth/profile')
      .then((res: any) => setProfile(res.user))
      .catch(() => setProfile(null));

    api('/api/notifications')
      .then((res: any) => setNotifMsg(res.message || ''))
      .catch(() => setNotifMsg(''));

    // Fetch credit balance
    api('/api/credits/balance')
      .then((res: any) => setCredits(res.data.balance))
      .catch(() => setCredits(0));
  }, []);

  const createOrder = async () => {
    try {
      const res: any = await api('/api/orders', {
        method: 'POST',
        body: JSON.stringify({ title: '快速约稿', description: '这是一个示例约稿' }),
      });
      setOrderMsg(res.message || '约稿创建成功');
    } catch (e: any) {
      setOrderMsg(e.message || '约稿失败');
    }
  };

  const uploadImage = async (file: File) => {
    setUploadMsg('正在上传并生成水印...');
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res: any = await api('/api/uploads/image', { method: 'POST', body: fd });
      const base = getApiBase();
      const wm = res.data?.watermark_url || res.watermark_url || '';
      const abs = wm.startsWith('http')
        ? wm
        : (base
            ? new URL(wm, base).toString()
            : new URL(wm, window.location.origin).toString());
      setPreviewUrl(abs);
      setUploadMsg('水印预览生成完成');
    } catch (e: any) {
      setUploadMsg(e.message || '上传失败');
    }
  };

  const topUpCredits = async () => {
    const amountStr = window.prompt('请输入充值金额（元）：', '10');
    if (amountStr === null) return; // user canceled
    const amount = parseFloat(amountStr);
    if (isNaN(amount) || amount <= 0) {
      alert('请输入有效的正数金额');
      return;
    }
    try {
      const res: any = await api('/api/credits/top-up', {
        method: 'POST',
        body: JSON.stringify({ amount }),
      });
      alert(res.message || '充值成功');
      // Refresh balance
      const balRes: any = await api('/api/credits/balance');
      setCredits(balRes.data.balance);
    } catch (e: any) {
      alert(e.message || '充值失败');
    }
  };

  const setDevApiBase = () => {
    try {
      localStorage.setItem('API_BASE_OVERRIDE', 'http://localhost:3003');
      window.location.reload();
    } catch {}
  };

  const clearPwaCache = async () => {
    try {
      const regs = await (navigator as any).serviceWorker?.getRegistrations?.();
      if (Array.isArray(regs)) {
        for (const r of regs) {
          await r.unregister();
        }
      }
      if ('caches' in window) {
        const keys = await caches.keys();
        await Promise.all(keys.map(k => caches.delete(k)));
      }
    } catch {}
    const url = window.location.href.split('#')[0].split('?')[0] + `?v=${Date.now()}`;
    window.location.replace(url);
  };

  const resetApiBaseToSameOrigin = () => {
    try {
      localStorage.setItem('API_BASE_OVERRIDE', '');
      window.location.reload();
    } catch {}
  };

  return (
    <div className="dashboard container">
      <div className="hero">
        <h2>我的工作台</h2>
        <p className="muted">{profile ? `欢迎，${profile.username}` : '欢迎使用画档Artfile'}</p>
        <div className="credit-balance" style={{ marginTop: 12, fontSize: 18, fontWeight: 600 }}>
          当前积分：{credits} （{credits / 100}元）
        </div>
        <button onClick={topUpCredits} className="btn btn-primary" style={{ marginTop: 8 }}>
          充值积分
        </button>
      </div>

      <div className="grid-gap" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))' }}>
        <section className="card">
          <div className="section-title">风格模型中心</div>
          <p className="subtitle">训练个人风格模型、生成作品、发现与分析</p>
          <div className="actions" style={{ marginTop: 8 }}>
            <Link to="/style-models"><button className="btn">进入风格模型</button></Link>
          </div>
          <div className="divider" />
          <div className="actions">
            <Link to="/style-models"><button>模型训练</button></Link>
            <Link to="/style-models"><button>作品生成</button></Link>
            <Link to="/style-models"><button>模型广场</button></Link>
            <Link to="/style-models"><button>数据分析</button></Link>
          </div>
        </section>

        <section className="card">
          <div className="section-title">开发工具</div>
          <div className="actions" style={{ gap: 8 }}>
            <button onClick={setDevApiBase}>设置API地址为3003</button>
            <button onClick={clearPwaCache}>清理PWA缓存并刷新</button>
            <button onClick={resetApiBaseToSameOrigin}>恢复同源API地址</button>
          </div>
        </section>

        <section className="card">
          <div className="section-title">快速约稿</div>
          <p className="subtitle">一键创建示例约稿，查看占位消息</p>
          <div className="actions">
            <button className="btn-primary" onClick={createOrder}>立即约稿</button>
          </div>
          {orderMsg && <p style={{ marginTop: 12 }}>{orderMsg}</p>}
        </section>

        <section className="card">
          <div className="section-title">进度水印预览</div>
           <p className="subtitle">上传图片，生成带 “画档Artfile PREVIEW” 的水印预览</p>
          <input className="input" type="file" accept="image/*" onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) uploadImage(f);
          }} />
          {uploadMsg && <p style={{ marginTop: 12 }}>{uploadMsg}</p>}
          {previewUrl && (
            <img src={previewUrl} alt="水印预览" style={{ marginTop: 12, width: '100%', borderRadius: 12 }} />
          )}
        </section>

        <section className="card">
          <div className="section-title">消息通知</div>
          <p className="subtitle">{notifMsg || '暂无通知'}</p>
          <div className="actions">
            <Link to="/artworks"><button>浏览作品</button></Link>
          </div>
        </section>

      </div>
    </div>
  );
}
