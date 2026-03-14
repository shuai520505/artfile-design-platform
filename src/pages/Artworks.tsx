import { useEffect, useState } from 'react';
import { api } from '../api';
import { Image, Search, AlertCircle } from 'lucide-react';

interface ArtworkItem {
  id: string;
  title: string;
  thumbnail_url: string;
  category: string;
  author?: string;
  created_at?: string;
}

export default function Artworks() {
  const [items, setItems] = useState<ArtworkItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchKeyword, setSearchKeyword] = useState('');

  useEffect(() => {
    loadArtworks();
  }, []);

  const loadArtworks = async (keyword?: string) => {
    setLoading(true);
    setError(null);
    try {
      const res: any = await api('/api/artworks');
      let data = res.items || res.artworks || [];
      
      // 搜索过滤
      if (keyword) {
        data = data.filter((item: ArtworkItem) => 
          item.title?.toLowerCase().includes(keyword.toLowerCase()) ||
          item.category?.toLowerCase().includes(keyword.toLowerCase())
        );
      }
      setItems(data);
    } catch (err: any) {
      setError(err.message || '加载失败');
      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    loadArtworks(searchKeyword);
  };

  return (
    <div className="container page">
      {/* Header */}
      <div className="hero">
        <h2>作品列表</h2>
        <p className="muted">精选活跃作品展示</p>
      </div>

      {/* Search Bar */}
      <form onSubmit={handleSearch} style={{ maxWidth: 480, margin: '0 auto 32px' }}>
        <div style={{ position: 'relative' }}>
          <Search size={20} style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)', color: 'var(--gray-400)' }} />
          <input
            className="input"
            placeholder="搜索作品名称或分类..."
            value={searchKeyword}
            onChange={e => setSearchKeyword(e.target.value)}
            style={{ paddingLeft: 48 }}
          />
        </div>
      </form>

      {/* Error State */}
      {error && (
        <div className="card" style={{ textAlign: 'center', color: 'var(--error)', padding: 40 }}>
          <AlertCircle size={48} style={{ marginBottom: 16, opacity: 0.5 }} />
          <p>加载失败: {error}</p>
          <button className="btn" style={{ marginTop: 16 }} onClick={() => loadArtworks()}>
            重新加载
          </button>
        </div>
      )}

      {/* Loading State */}
      {loading && !error && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 16 }}>
          {[1, 2, 3, 4, 5, 6].map(i => (
            <div key={i} className="card" style={{ padding: 0, overflow: 'hidden' }}>
              <div style={{ height: 180, background: 'linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%)', backgroundSize: '200% 100%', animation: 'shimmer 1.5s infinite' }} />
              <div style={{ padding: 16 }}>
                <div style={{ height: 16, background: '#f0f0f0', borderRadius: 4, marginBottom: 8, animation: 'shimmer 1.5s infinite' }} />
                <div style={{ height: 12, width: '60%', background: '#f0f0f0', borderRadius: 4, animation: 'shimmer 1.5s infinite' }} />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && items.length === 0 && (
        <div className="empty">
          <Image size={64} style={{ opacity: 0.3 }} />
          <p className="empty-title">暂无作品</p>
          <p className="muted">还没有发布作品，快来上传吧</p>
        </div>
      )}

      {/* Artwork Grid */}
      {!loading && !error && items.length > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 16 }}>
          {items.map(item => (
            <div key={item.id} className="card" style={{ padding: 0, overflow: 'hidden' }}>
              <img
                src={item.thumbnail_url || 'https://via.placeholder.com/400x300?text=作品'}
                alt={item.title}
                style={{ width: '100%', height: 180, objectFit: 'cover' }}
                onError={e => {
                  (e.target as HTMLImageElement).src = 'https://via.placeholder.com/400x300?text=作品';
                }}
              />
              <div style={{ padding: 16 }}>
                <h4 style={{ margin: 0, fontSize: 16, fontWeight: 600 }}>{item.title}</h4>
                <p className="muted" style={{ marginTop: 4, fontSize: 13 }}>
                  {item.category} {item.author && `· ${item.author}`}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      <style>{`
        @keyframes shimmer {
          0% { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }
      `}</style>
    </div>
  );
}
