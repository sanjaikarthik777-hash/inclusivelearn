import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { useToast } from '../contexts/ToastContext'
import { useTheme } from '../contexts/ThemeContext'

const FEATURES = [
  { icon: '🤟', text: 'Sign Language Support' },
  { icon: '🔊', text: 'Audio Narration Mode' },
  { icon: '🤖', text: 'AI Tutor 24/7' },
  { icon: '♿', text: 'Full Accessibility' },
]

const AuthLayout = ({ children, title, subtitle }) => (
  <div style={{ minHeight: '100vh', display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(320px,1fr))', background: 'var(--bg-primary)' }}>
    {/* Left Panel - Branding */}
    <div style={{
      background: 'linear-gradient(135deg, #0A0B1F 0%, #0E0F2A 100%)',
      padding: '3rem 3rem',
      display: 'flex', flexDirection: 'column', justifyContent: 'center',
      position: 'relative', overflow: 'hidden',
      borderRight: '1px solid var(--border)'
    }}>
      <div style={{ position: 'absolute', top: '-20%', left: '-20%', width: 500, height: 500, background: 'radial-gradient(circle,rgba(91,79,233,0.18) 0%,transparent 65%)', borderRadius: '50%', pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', bottom: '-15%', right: '-10%', width: 350, height: 350, background: 'radial-gradient(circle,rgba(0,194,203,0.1) 0%,transparent 65%)', borderRadius: '50%', pointerEvents: 'none' }} />
      <div style={{ position: 'relative', zIndex: 1 }}>
        <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.6rem', marginBottom: '3rem', textDecoration: 'none' }}>
          <div style={{ width: 40, height: 40, borderRadius: 12, background: 'var(--gradient-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem', boxShadow: '0 4px 20px rgba(91,79,233,0.5)' }}>🧠</div>
          <span style={{ fontSize: '1.4rem', fontWeight: 800, background: 'var(--gradient-primary)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text', letterSpacing: '-0.02em' }}>InclusiveLearn</span>
        </Link>
        <h1 style={{ fontSize: 'clamp(1.8rem,3vw,2.6rem)', fontWeight: 900, lineHeight: 1.15, marginBottom: '1rem', letterSpacing: '-0.03em', color: 'var(--text-primary)' }}>
          Learn Without<br /><span className="gradient-text">Any Limits</span>
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '1rem', lineHeight: 1.7, marginBottom: '2.5rem', fontFamily: 'var(--font-secondary)', maxWidth: 380 }}>
          The most accessible learning platform in the world. Designed for every student, including those who are deaf or blind.
        </p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {FEATURES.map(f => (
            <div key={f.text} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div style={{ width: 32, height: 32, borderRadius: 8, background: 'rgba(91,79,233,0.12)', border: '1px solid rgba(91,79,233,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.9rem', flexShrink: 0 }}>{f.icon}</div>
              <span style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', fontFamily: 'var(--font-secondary)', fontWeight: 500 }}>{f.text}</span>
            </div>
          ))}
        </div>
      </div>
    </div>

    {/* Right Panel - Form */}
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2.5rem', background: 'var(--bg-primary)', position: 'relative' }}>
      <div style={{ width: '100%', maxWidth: 420 }}>
        <div style={{ marginBottom: '2rem' }}>
          <h2 style={{ fontSize: '1.65rem', fontWeight: 800, marginBottom: '0.4rem', letterSpacing: '-0.02em' }}>{title}</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', fontFamily: 'var(--font-secondary)' }}>{subtitle}</p>
        </div>
        {children}
      </div>
    </div>
  </div>
)

const FormGroup = ({ label, icon, type = 'text', id, placeholder, value, onChange, required, children }) => (
  <div style={{ marginBottom: '1.1rem' }}>
    <label className="form-label" htmlFor={id}>{label}</label>
    <div className="input-wrapper">
      {icon && <i className={`bi bi-${icon} input-icon`}></i>}
      <input type={type} id={id} className="form-control" placeholder={placeholder} value={value} onChange={onChange} required={required} autoComplete="off" />
      {children}
    </div>
  </div>
)

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const { login, register } = useAuth()
  const { show } = useToast()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(''); setLoading(true)
    try {
      const user = await login(email, password)
      show('Welcome back! 🎉', 'success')
      navigate(user.role === 'admin' ? '/admin' : '/courses')
    } catch (err) { setError(err.message) }
    finally { setLoading(false) }
  }

  const demoLogin = async (role) => {
    const emails = { student: 'demo.student@inclusivelearn.com' }
    const demoEmail = emails[role], demoPw = 'demo1234'
    try { await register({ name: 'Demo Student', email: demoEmail, password: demoPw, role: 'student' }) } catch {}
    setEmail(demoEmail); setPassword(demoPw)
    setLoading(true); setError('')
    try {
      const user = await login(demoEmail, demoPw)
      show(`Logged in as Student!`, 'success')
      navigate('/courses')
    } catch (err) { setError(err.message) } finally { setLoading(false) }
  }

  return (
    <AuthLayout title="Welcome Back 👋" subtitle="Sign in to continue your learning journey">
      {error && (
        <div style={{ background: 'rgba(255,77,109,0.08)', border: '1px solid rgba(255,77,109,0.25)', borderRadius: 'var(--radius-md)', padding: '0.75rem 1rem', fontSize: '0.88rem', color: 'var(--accent)', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: 8, fontFamily: 'var(--font-secondary)' }}>
          <i className="bi bi-exclamation-circle-fill"></i> {error}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <FormGroup label="Email Address" icon="envelope" type="email" id="email" placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} required />
        <div style={{ marginBottom: '1.1rem' }}>
          <label className="form-label" htmlFor="password">Password</label>
          <div className="input-wrapper">
            <i className="bi bi-lock input-icon"></i>
            <input type={showPw ? 'text' : 'password'} id="password" className="form-control" placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)} required />
            <i className={`bi bi-eye${showPw ? '-slash' : ''}`} onClick={() => setShowPw(!showPw)} style={{ position: 'absolute', right: '1rem', top: '50%', transform: 'translateY(-50%)', cursor: 'pointer', color: 'var(--text-muted)', fontSize: '1rem' }}></i>
          </div>
        </div>
        <button type="submit" className="btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '0.9rem', fontSize: '1rem', marginBottom: '1rem' }} disabled={loading}>
          {loading ? <><span className="loading-spinner" style={{ width: 18, height: 18, borderWidth: 2 }}></span> Signing in...</> : <><i className="bi bi-box-arrow-in-right"></i> Sign In</>}
        </button>
      </form>

      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', margin: '1.25rem 0', color: 'var(--text-muted)', fontSize: '0.82rem', fontFamily: 'var(--font-secondary)' }}>
        <div style={{ flex: 1, height: 1, background: 'var(--border)' }}></div>or try a demo<div style={{ flex: 1, height: 1, background: 'var(--border)' }}></div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '0.75rem', marginBottom: '1.5rem' }}>
        <button className="btn-outline" style={{ padding: '0.6rem', justifyContent: 'center', fontSize: '0.88rem' }} onClick={() => demoLogin('student')}>🎓 Demo Student Login</button>
      </div>
      <p style={{ textAlign: 'center', fontSize: '0.88rem', color: 'var(--text-secondary)', fontFamily: 'var(--font-secondary)' }}>
        Don't have an account? <Link to="/register" style={{ color: 'var(--primary)', fontWeight: 700 }}>Sign up free →</Link>
      </p>
    </AuthLayout>
  )
}
