import { StrictMode, Component, type ErrorInfo, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import './index.css'
import App from './App'

// Error Boundary Component
class ErrorBoundary extends Component<{ children: ReactNode; fallback?: ReactNode }> {
  state = { hasError: false, error: null as Error | null }
  
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error }
  }
  
  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('React Error Boundary caught an error:', error, errorInfo)
  }
  
  render() {
    if (this.state.hasError) {
      return this.props.fallback || (
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '100vh',
          padding: 40,
          textAlign: 'center',
        }}>
          <h1 style={{ fontSize: 24, marginBottom: 16 }}>页面出错啦</h1>
          <p className="muted" style={{ marginBottom: 24 }}>请尝试刷新页面</p>
          <button
            className="btn btn-primary"
            onClick={() => {
              this.setState({ hasError: false, error: null })
              window.location.reload()
            }}
          >
            刷新页面
          </button>
          <details style={{ marginTop: 32, textAlign: 'left', maxWidth: 600 }}>
            <summary style={{ cursor: 'pointer', marginBottom: 8 }}>查看错误详情</summary>
            <pre style={{ 
              padding: 16, 
              background: '#fee2e2', 
              borderRadius: 8, 
              fontSize: 12,
              overflow: 'auto',
              color: '#991b1b'
            }}>
              {this.state.error?.toString()}
            </pre>
          </details>
        </div>
      )
    }
    return this.props.children
  }
}

// PWA Reset Utility
async function resetPWA() {
  try {
    if ('serviceWorker' in navigator) {
      const regs = await navigator.serviceWorker.getRegistrations()
      for (const r of regs) {
        try { await r.unregister() } catch {}
      }
    }
    if ('caches' in window) {
      const names = await caches.keys()
      for (const n of names) {
        try { await caches.delete(n) } catch {}
      }
    }
  } finally {
    const url = `${location.origin}/#/login`
    location.replace(url)
  }
}

// Handle URL reset parameter
const url = new URL(location.href)
if (url.searchParams.get('reset') === '1' || url.hash.includes('reset')) {
  resetPWA()
  // @ts-ignore
  window.resetPWA = resetPWA
} else {
  // @ts-ignore
  window.resetPWA = resetPWA
}

// Handle hash routing for non-hash URLs
if (!location.hash && location.pathname && location.pathname !== '/') {
  const target = `#${location.pathname}${location.search || ''}`
  history.replaceState(null, '', target)
}

// Render App
const rootElement = document.getElementById('root')
if (!rootElement) {
  throw new Error('Root element not found')
}

createRoot(rootElement).render(
  <StrictMode>
    <ErrorBoundary>
      <HashRouter>
        <App />
      </HashRouter>
    </ErrorBoundary>
  </StrictMode>,
)
