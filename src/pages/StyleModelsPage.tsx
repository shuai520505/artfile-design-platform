import { useState } from 'react'
import StyleModelCreator from './StyleModelCreator'
import ArtworkGenerator from './ArtworkGenerator'
import StyleModelGallery from './StyleModelGallery'
import StyleModelAnalytics from './StyleModelAnalytics'
import { Palette, Wand2, Grid, BarChart3 } from 'lucide-react'

type TabType = 'creator' | 'generator' | 'gallery' | 'analytics'

interface TabItem {
  key: TabType;
  label: string;
  icon: typeof Palette;
  component: React.ReactNode;
}

const tabs: TabItem[] = [
  { key: 'creator', label: '模型训练', icon: Palette, component: <StyleModelCreator /> },
  { key: 'generator', label: '作品生成', icon: Wand2, component: <ArtworkGenerator /> },
  { key: 'gallery', label: '模型广场', icon: Grid, component: <StyleModelGallery /> },
  { key: 'analytics', label: '数据分析', icon: BarChart3, component: <StyleModelAnalytics /> },
]

export default function StyleModelsPage() {
  const [activeTab, setActiveTab] = useState<TabType>('creator')

  return (
    <div className="style-models container page">
      {/* Header */}
      <div className="hero">
        <h2>风格模型中心</h2>
        <p className="muted">训练个人风格模型、生成作品、发现与分析</p>
      </div>

      {/* Tab Navigation */}
      <div style={{ 
        display: 'flex', 
        gap: 8, 
        marginBottom: 32, 
        padding: 8,
        background: 'var(--gray-100)',
        borderRadius: 16,
        width: 'fit-content',
        marginLeft: 'auto',
        marginRight: 'auto'
      }}>
        {tabs.map(tab => {
          const Icon = tab.icon
          const isActive = activeTab === tab.key
          return (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '12px 24px',
                border: 'none',
                borderRadius: 12,
                fontSize: 14,
                fontWeight: 600,
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                background: isActive ? 'white' : 'transparent',
                color: isActive ? 'var(--primary)' : 'var(--gray-600)',
                boxShadow: isActive ? '0 2px 8px rgba(0,0,0,0.08)' : 'none',
                transform: isActive ? 'scale(1.02)' : 'scale(1)',
              }}
            >
              <Icon size={18} />
              {tab.label}
            </button>
          )
        })}
      </div>

      {/* Tab Content */}
      <div className="tab-content" style={{ animation: 'fadeIn 0.3s ease' }}>
        {tabs.find(t => t.key === activeTab)?.component}
      </div>

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  )
}
