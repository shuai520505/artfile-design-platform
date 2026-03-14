import type { ReactNode } from 'react';

interface LoadingSkeletonProps {
  count?: number;
  height?: number;
}

export function LoadingSkeleton({ count = 1, height = 120 }: LoadingSkeletonProps) {
  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          style={{
            height,
            background: 'linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%)',
            backgroundSize: '200% 100%',
            animation: 'shimmer 1.5s infinite',
            borderRadius: 12,
            marginBottom: 16,
          }}
        />
      ))}
    </>
  );
}

interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
}

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="empty" style={{ padding: 60 }}>
      {icon && <div style={{ fontSize: 48, marginBottom: 16, opacity: 0.4 }}>{icon}</div>}
      <p className="empty-title" style={{ fontSize: 18, fontWeight: 600, marginBottom: 8 }}>{title}</p>
      {description && <p className="muted" style={{ marginBottom: action ? 16 : 0 }}>{description}</p>}
      {action}
    </div>
  );
}

interface ErrorStateProps {
  message: string;
  onRetry?: () => void;
}

export function ErrorState({ message, onRetry }: ErrorStateProps) {
  return (
    <div className="empty" style={{ padding: 40 }}>
      <div style={{ fontSize: 48, marginBottom: 16, opacity: 0.4 }}>⚠️</div>
      <p style={{ color: 'var(--error)', marginBottom: onRetry ? 16 : 0 }}>{message}</p>
      {onRetry && (
        <button className="btn" onClick={onRetry}>
          重新加载
        </button>
      )}
    </div>
  );
}

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}

export function PageHeader({ title, subtitle, action }: PageHeaderProps) {
  return (
    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 32, flexWrap: 'wrap', gap: 16 }}>
      <div>
        <h2 style={{ margin: '0 0 8px', fontSize: 28, fontWeight: 700 }}>{title}</h2>
        {subtitle && <p className="muted" style={{ margin: 0 }}>{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

interface BadgeProps {
  type?: 'primary' | 'success' | 'warning' | 'error';
  children: ReactNode;
}

export function Badge({ type = 'primary', children }: BadgeProps) {
  const colors = {
    primary: { bg: 'rgba(99, 102, 241, 0.1)', color: '#6366f1' },
    success: { bg: 'rgba(16, 185, 129, 0.1)', color: '#10b981' },
    warning: { bg: 'rgba(245, 158, 11, 0.1)', color: '#f59e0b' },
    error: { bg: 'rgba(239, 68, 68, 0.1)', color: '#ef4444' },
  };
  
  return (
    <span style={{
      display: 'inline-flex',
      alignItems: 'center',
      padding: '4px 12px',
      borderRadius: 20,
      fontSize: 12,
      fontWeight: 600,
      background: colors[type].bg,
      color: colors[type].color,
    }}>
      {children}
    </span>
  );
}

interface CardProps {
  children: ReactNode;
  className?: string;
  style?: React.CSSProperties;
  onClick?: () => void;
}

export function Card({ children, className, style, onClick }: CardProps) {
  return (
    <div
      className={`card ${className || ''}`}
      style={{
        ...style,
        cursor: onClick ? 'pointer' : 'default',
        transition: 'all 0.2s ease',
      }}
      onClick={onClick}
    >
      {children}
    </div>
  );
}

interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  onSearch: () => void;
  placeholder?: string;
}

export function SearchInput({ value, onChange, onSearch, placeholder = '搜索...' }: SearchInputProps) {
  return (
    <div style={{ position: 'relative', maxWidth: 480 }}>
      <input
        className="input"
        placeholder={placeholder}
        value={value}
        onChange={e => onChange(e.target.value)}
        onKeyDown={e => e.key === 'Enter' && onSearch()}
        style={{ paddingLeft: 44 }}
      />
      <button
        onClick={onSearch}
        style={{
          position: 'absolute',
          right: 12,
          top: '50%',
          transform: 'translateY(-50%)',
          background: 'none',
          border: 'none',
          cursor: 'pointer',
          color: 'var(--gray-400)',
        }}
      >
        🔍
      </button>
    </div>
  );
}
