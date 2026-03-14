const DEV_DEFAULT = 'http://localhost:3003';
const ELECTRON_API = 'http://localhost:3001';

const API_BASE = (() => {
  // 检测Electron桌面环境
  const isElectron = typeof window !== 'undefined' && 
    (window as any).electronAPI !== undefined;
  
  if (isElectron) {
    // Electron环境中使用内置后端服务器
    return ELECTRON_API;
  }
  
  const isDev = !!(import.meta as any).env?.DEV;
  const override = typeof window !== 'undefined' && isDev ? window.localStorage.getItem('API_BASE_OVERRIDE') : null;
  if (override !== null && isDev) return override;
  if (typeof window !== 'undefined') {
    // 浏览器环境一律同源，相对路径，避免跨端口问题
    return '';
  }
  const envBase = (import.meta as any).env.VITE_API_BASE;
  return envBase || DEV_DEFAULT;
})();

export function getApiBase(): string {
  return API_BASE as string;
}

export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem('token');
  const headers = new Headers(options.headers || {});
  const isFormData = typeof FormData !== 'undefined' && (options as any).body instanceof FormData;
  if (!isFormData && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json');
  if (token) headers.set('Authorization', `Bearer ${token}`);

  const attempts = 3;
  let lastErr: any = null;
  for (let i = 0; i < attempts; i++) {
    try {
      const url = path.startsWith('/api/') ? path : (API_BASE ? `${API_BASE}${path}` : path);
      const res = await fetch(url, { ...options, headers });
      const ct = res.headers.get('content-type') || '';
      const isJson = ct.includes('application/json');
      const data = isJson ? await res.json() : { success: res.ok };
      if (!data.success) throw new Error((data as any).error || (data as any).message || '请求失败');
      return ((data as any).data ?? data) as T;
    } catch (e: any) {
      lastErr = e;
      const msg = String(e?.message || '');
      const isNetwork = msg.includes('Failed to fetch') || msg.includes('Network request failed') || e?.name === 'TypeError';
      if (!isNetwork || i === attempts - 1) break;
      await new Promise(r => setTimeout(r, 600));
    }
  }
  try {
    if ((API_BASE as string).includes('localhost') && !path.startsWith('/api/')) {
      const alt = (API_BASE as string).replace('localhost', '127.0.0.1');
      const res = await fetch(`${alt}${path}`, { ...options, headers });
      const ct = res.headers.get('content-type') || '';
      const isJson = ct.includes('application/json');
      const data = isJson ? await res.json() : { success: res.ok };
      if (!data.success) throw new Error((data as any).error || (data as any).message || '请求失败');
      return ((data as any).data ?? data) as T;
    }
  } catch (e: any) {
    lastErr = e;
  }
  throw new Error(lastErr?.message || '网络请求失败');
}

export function setAuth(token: string) {
  localStorage.setItem('token', token);
}

export function clearAuth() {
  localStorage.removeItem('token');
}
