import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { useTheme } from '../../contexts/ThemeContext'
import { useState, useEffect } from 'react'

export default function Navbar({ variant = 'top' }) {
  const { user, isLoggedIn, logout } = useAuth()
  const { theme, toggle } = useTheme()
  const navigate = useNavigate()
  const location = useLocation()
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const handleLogout = () => { logout(); navigate('/') }
  const isActive = (path) => location.pathname === path ? 'active' : ''

  if (variant === 'sidebar') {
    return (
      <aside style={{
        width: '280px',
        height: '100vh',
        position: 'sticky',
        top: 0,
        background: 'rgba(6,7,26,0.85)',
        backdropFilter: 'blur(32px)',
        borderRight: '1px solid var(--border)',
        display: 'flex',
        flexDirection: 'column',
        padding: '2rem 1.5rem',
        zIndex: 1000
      }}>
        {/* Brand */}
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', textDecoration: 'none', marginBottom: '3rem' }}>
          <div className="pulse-anim" style={{
            width: 40, height: 40, borderRadius: '12px', background: 'var(--gradient-primary)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.25rem', flexShrink: 0, boxShadow: 'var(--shadow-glow)'
          }}>✨</div>
          <span className="navbar-brand" style={{ fontSize: '1.4rem' }}>InclusiveLearn</span>
        </Link>

        {/* Navigation Links */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', flex: 1 }}>
          <div style={{ fontSize: '0.65rem', textTransform: 'uppercase', letterSpacing: '2px', color: 'var(--text-muted)', fontWeight: 800, marginBottom: '0.5rem', marginLeft: '0.5rem' }}>Menu</div>
          {[['/', 'Home', 'house-door'], ['/courses', 'Courses', 'collection-play'], ['/ai-tutor', 'AI Tutor', 'robot'], ['/study-plan', 'Study Plan', 'calendar3']].map(([path, label, icon]) => (
            <Link key={path} to={path} className={`nav-link ${isActive(path)}`} style={{ 
              display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.85rem 1.25rem', borderRadius: '14px',
              fontSize: '0.95rem', fontWeight: isActive(path) ? 700 : 500,
              background: isActive(path) ? 'rgba(108,92,231,0.1)' : 'transparent',
              color: isActive(path) ? 'var(--primary-light)' : 'var(--text-secondary)'
            }}>
              <i className={`bi bi-${icon}`} style={{ fontSize: '1.1rem' }}></i>
              {label}
            </Link>
          ))}
        </div>

        {/* Bottom Actions */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: 'auto', borderTop: '1px solid var(--border)', paddingTop: '1.5rem' }}>
          {isLoggedIn ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.5rem' }}>
                <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'var(--gradient-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 800 }}>
                  {user?.name?.charAt(0)?.toUpperCase() || '?'}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user?.name}</div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px' }}>{user?.role || 'Student'}</div>
                </div>
              </div>
              
              {user?.role === 'admin' && (
                <Link to="/admin" className="btn-outline" style={{ justifyContent: 'center', width: '100% border-color: var(--accent-orange), color: var(--accent-orange)' }}>Admin Dashboard</Link>
              )}
              
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button className="theme-toggle" onClick={toggle} style={{ width: '42px', height: '42px', flexShrink: 0 }}>
                  {theme === 'dark' ? '☀️' : '🌙'}
                </button>
                <button className="btn-outline" style={{ flex: 1, justifyContent: 'center', padding: '0.5rem' }} onClick={handleLogout}>
                  Logout
                </button>
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <Link to="/login" className="btn-outline" style={{ justifyContent: 'center' }}>Login</Link>
              <Link to="/register" className="btn-primary" style={{ justifyContent: 'center' }}>Get Started</Link>
              <div style={{ display: 'flex', justifyContent: 'center', marginTop: '0.5rem' }}>
                <button className="theme-toggle" onClick={toggle}>
                  {theme === 'dark' ? '☀️' : '🌙'}
                </button>
              </div>
            </div>
          )}
        </div>
      </aside>
    )
  }

  return (
    <nav className="navbar" style={{
      boxShadow: scrolled ? '0 10px 40px rgba(0,0,0,0.5)' : 'none',
      borderBottom: scrolled ? '1px solid var(--border-glow)' : '1px solid var(--border)',
      background: scrolled ? 'rgba(6,7,26,0.95)' : 'rgba(6,7,26,0.88)'
    }}>
      <div style={{ maxWidth: 1240, margin: '0 auto', padding: '0 1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        
        {/* Brand */}
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', textDecoration: 'none' }}>
          <div className="pulse-anim" style={{
            width: 40, height: 40, borderRadius: '12px',
            background: 'var(--gradient-primary)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '1.25rem', flexShrink: 0, boxShadow: 'var(--shadow-glow)'
          }}>✨</div>
          <span className="navbar-brand">InclusiveLearn</span>
        </Link>

        {/* Desktop Nav */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }} className="desktop-nav">
          {[['/', 'Home'], ['/courses', 'Courses'], ['/ai-tutor', 'AI Tutor'], ['/study-plan', 'Study Plan']].map(([path, label]) => (
            <Link key={path} to={path} className={`nav-link ${isActive(path)}`}>{label}</Link>
          ))}

          {isLoggedIn ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', marginLeft: '1rem' }}>
              {user?.role === 'admin' && (
                <Link to="/admin" className="nav-link" style={{ color: 'var(--accent-orange)' }}>Admin</Link>
              )}
              <div style={{
                display: 'flex', alignItems: 'center', gap: '0.6rem',
                background: 'rgba(108,92,231,0.1)', border: '1px solid rgba(108,92,231,0.3)',
                borderRadius: 'var(--radius-pill)', padding: '0.35rem 1rem 0.35rem 0.35rem',
                boxShadow: 'inset 0 0 10px rgba(108,92,231,0.1)'
              }}>
                <div style={{
                  width: 32, height: 32, borderRadius: '50%', background: 'var(--gradient-primary)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '0.9rem', color: 'white', fontWeight: 800,
                  boxShadow: '0 0 10px rgba(108,92,231,0.5)'
                }}>
                  {user?.name?.charAt(0)?.toUpperCase() || '?'}
                </div>
                <span style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '0.5px' }}>{user?.name}</span>
              </div>
              <button
                className="btn-outline"
                style={{ padding: '0.45rem 1.25rem', fontSize: '0.85rem' }}
                onClick={handleLogout}
              >Logout</button>
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', marginLeft: '1rem' }}>
              <Link to="/login" className={`nav-link ${isActive('/login')}`}>Login</Link>
              <Link to="/register" className="btn-primary" style={{ padding: '0.6rem 1.5rem', fontSize: '0.9rem' }}>Get Started</Link>
            </div>
          )}
          <button className="theme-toggle" onClick={toggle} style={{ marginLeft: '1rem' }}>
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>
        </div>
      </div>
    </nav>
  )
}
