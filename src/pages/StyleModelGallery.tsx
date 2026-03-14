import { useEffect, useState } from 'react'
import { api } from '../api'
import { Search, AlertCircle, Grid3X3 } from 'lucide-react'

interface StyleModel {
  id: string;
  name: string;
  description: string;
  rating?: number;
  usageCount?: number;
  modelType?: string;
  isPublic?: boolean;
  created_at?: string;
}

export default function StyleModelGallery() {
  const [items, setItems] = useState<StyleModel[]>([])
  const [tags, setTags] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

interface ApiResponse {
  styleModels?: StyleModel[];
}

  const load = async () => {
    setLoading(true)
    setError(null)
    try {
      const qs = tags ? `?tags=${encodeURIComponent(tags)}` : ''
      const data: ApiResponse = await api(`/api/style-models/discover${qs}`)
      setItems(data.styleModels || [])
    } catch (e) {
      setError(e instanceof Error ? e.message : '加载失败')
      setItems([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { 
    load() 
  }, [tags])

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    load()
  }

  const getModelTypeLabel = (type?: string) => {
    const labels: Record<string, string> = {
      'stable_diffusion': 'SD',
      'midjourney': 'MJ',
      'dalle': 'DALL-E',
      'custom': '自定义'
    }
    return type ? labels[type] || type : '通用'
  }

  return (
    <div className="card">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <h3 style={{ margin: 0, fontSize: 20, fontWeight: 600 }}>风格模型广场</h3>
        <span className="badge badge-primary">{items.length} 个模型</span>
      </div>

      {/* Search */}
      <form onSubmit={handleSearch} style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', gap: 12 }}>
          <div style={{ position: 'relative', flex: 1 }}>
            <Search size={18} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--gray-400)' }} />
            <input
              className="input"
              placeholder="按标签过滤，逗号分隔..."
              value={tags}
              onChange={e => setTags(e.target.value)}
              style={{ paddingLeft: 44 }}
            />
          </div>
          <button type="submit" className="btn btn-primary" style={{ padding: '12px 24px' }}>
            搜索
          </button>
        </div>
      </form>

      {/* Error State */}
      {error && (
        <div style={{ textAlign: 'center', padding: 40, color: 'var(--error)' }}>
          <AlertCircle size={40} style={{ marginBottom: 12, opacity: 0.5 }} />
          <p>{error}</p>
          <button className="btn" style={{ marginTop: 12 }} onClick={load}>重新加载</button>
        </div>
      )}

      {/* Loading State */}
      {loading && !error && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 16 }}>
          {[1, 2, 3, 4, 5, 6].map(i => (
            <div key={i} className="card" style={{ padding: 16 }}>
              <div style={{ height: 120, background: 'linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%)', backgroundSize: '200% 100%', animation: 'shimmer 1.5s infinite', borderRadius: 8, marginBottom: 12 }} />
              <div style={{ height: 16, background: '#f0f0f0', borderRadius: 4, marginBottom: 8, animation: 'shimmer 1.5s infinite' }} />
              <div style={{ height: 12, width: '70%', background: '#f0f0f0', borderRadius: 4, animation: 'shimmer 1.5s infinite' }} />
            </div>
          ))}
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && items.length === 0 && (
        <div className="empty">
          <Grid3X3 size={48} style={{ opacity: 0.3 }} />
          <p className="empty-title">暂无公开模型</p>
          <p className="muted">成为第一个发布模型的用户吧</p>
        </div>
      )}

      {/* Model Grid */}
      {!loading && !error && items.length > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 16 }}>
          {items.map(m => (
            <div key={m.id} className="card" style={{ padding: 16, transition: 'all 0.2s' }}>
              <div style={{ 
                height: 80, 
                background: 'linear-gradient(135deg, var(--primary-light), var(--primary))',
                borderRadius: 8,
                marginBottom: 12,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 32
              }}>
                🎨
              </div>
              <h4 style={{ margin: '0 0 8px', fontSize: 16, fontWeight: 600 }}>{m.name}</h4>
              <p className="muted" style={{ margin: 0, fontSize: 13, lineHeight: 1.5, minHeight: 40 }}>
                {m.description || '暂无描述'}
              </p>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 12, fontSize: 12, color: 'var(--gray-500)' }}>
                <span>⭐ {(m.rating ?? 0).toFixed(1)}</span>
                <span>📦 {m.usageCount ?? 0}</span>
                <span className="badge badge-primary" style={{ marginLeft: 'auto' }}>{getModelTypeLabel(m.modelType)}</span>
              </div>
              <a
                href={`/style-models?model=${m.id}`}
                style={{ 
                  display: 'block',
                  textAlign: 'center',
                  marginTop: 12,
                  padding: '8px 16px',
                  background: 'var(--gray-100)',
                  borderRadius: 8,
                  color: 'var(--gray-700)',
                  fontSize: 13,
                  fontWeight: 500,
                  textDecoration: 'none',
                  transition: 'all 0.2s'
                }}
                onMouseEnter={(e) => e.currentTarget.style.background = 'var(--gray-200)'}
                onMouseLeave={(e) => e.currentTarget.style.background = 'var(--gray-100)'}
              >
                查看详情
              </a>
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
  )
}
