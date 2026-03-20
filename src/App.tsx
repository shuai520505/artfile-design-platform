import { Routes, Route, Link, useLocation } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { Palette, Image, Clock, LayoutDashboard, LogIn, UserPlus, Menu, X } from 'lucide-react';
import './App.css';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Artworks from './pages/Artworks';
import Dashboard from './pages/Dashboard';
import TimeManagementDemo from './pages/TimeManagementDemo';
import StyleModelsPage from './pages/StyleModelsPage';
import NotFound from './pages/NotFound';

function Navbar() {
  const location = useLocation();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { path: '/artworks', label: '作品', icon: Image },
    { path: '/time-management', label: '时间沙漏', icon: Clock },
    { path: '/style-models', label: '风格模型', icon: Palette },
    { path: '/dashboard', label: '工作台', icon: LayoutDashboard },
  ];

  const isActive = (path: string) => location.pathname === path;

  return (
    <header className={`navbar ${isScrolled ? 'navbar--scrolled' : ''}`}>
      <div className="navbar-inner">
        <Link to="/" className="navbar-brand">
          <div className="brand-icon">🎨</div>
           <span className="brand-text">画档Artfile</span>
        </Link>

        {/* 桌面导航 */}
        <nav className="navbar-nav">
          {navLinks.map((link) => {
            const Icon = link.icon;
            return (
              <Link
                key={link.path}
                to={link.path}
                className={`nav-link ${isActive(link.path) ? 'nav-link--active' : ''}`}
              >
                <Icon size={18} />
                <span>{link.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="navbar-actions">
          <Link to="/login" className="btn btn-ghost">
            <LogIn size={18} />
            <span>登录</span>
          </Link>
          <Link to="/register" className="btn btn-primary">
            <UserPlus size={18} />
            <span>注册</span>
          </Link>
        </div>

        {/* 移动端菜单按钮 */}
        <button
          className="mobile-menu-btn"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        >
          {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* 移动端菜单 */}
      {isMobileMenuOpen && (
        <div className="navbar-mobile">
          {navLinks.map((link) => {
            const Icon = link.icon;
            return (
              <Link
                key={link.path}
                to={link.path}
                className={`nav-link ${isActive(link.path) ? 'nav-link--active' : ''}`}
                onClick={() => setIsMobileMenuOpen(false)}
              >
                <Icon size={20} />
                <span>{link.label}</span>
              </Link>
            );
          })}
          <div className="nav-mobile-actions">
            <Link to="/login" className="btn btn-ghost" onClick={() => setIsMobileMenuOpen(false)}>
              <LogIn size={20} />
              <span>登录</span>
            </Link>
            <Link to="/register" className="btn btn-primary" onClick={() => setIsMobileMenuOpen(false)}>
              <UserPlus size={20} />
              <span>注册</span>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-content">
        <div className="footer-brand">
          <span className="brand-icon">🎨</span>
          <span>画档Artfile</span>
        </div>
        <p className="footer-tagline">让创作更简单 · 约稿 · 共创 · 展示</p>
         <p className="footer-copy">© 2024 画档Artfile · 提供约稿与共创服务</p>
      </div>
    </footer>
  );
}

export default function App() {
  return (
    <>
      <Navbar />
      <main className="main-content">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/artworks" element={<Artworks />} />
          <Route path="/time-management" element={<TimeManagementDemo />} />
          <Route path="/style-models" element={<StyleModelsPage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </>
  );
}
