import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { useToast } from '../contexts/ToastContext'

const PREFS = [
  { key: 'deafMode', icon: '🤟', label: 'Deaf Mode', desc: 'Always show subtitles and sign language' },
  { key: 'blindMode', icon: '👁', label: 'Blind Mode', desc: 'Audio narration and voice navigation by default' },
  { key: 'highContrast', icon: '◑', label: 'High Contrast', desc: 'Enhanced visual contrast for better readability' },
  { key: 'largeFont', icon: 'Aᴬ', label: 'Large Font', desc: 'Increased text size throughout the platform' },
]

const FEATURES = [
  { icon: '🤟', text: 'Sign Language Support' },
  { icon: '🔊', text: 'Audio Narration Mode' },
  { icon: '🤖', text: 'AI Tutor 24/7' },
  { icon: '♿', text: 'Full Accessibility' },
]

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [role, setRole] = useState('student')
  const [prefs, setPrefs] = useState({ deafMode: false, blindMode: false, highContrast: false, largeFont: false })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const { register } = useAuth()
  const { show } = useToast()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(''); setLoading(true)
    try {
      const user = await register({ ...form, role, accessibility: prefs })
      localStorage.setItem('il-access', JSON.stringify(prefs))
      show('🎉 Welcome to InclusiveLearn!', 'success')
      navigate(user.role === 'admin' ? '/admin' : '/courses')
    } catch (err) { setError(err.message) } finally { setLoading(false) }
  }

  return (
    <div style={{ minHeight: '100vh', display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(320px,1fr))', background: 'var(--bg-primary)' }}>
      {/* Left — Branding Panel */}
      <div style={{
        background: 'linear-gradient(135deg, #0A0B1F 0%, #0E0F2A 100%)',
        padding: '3rem', display: 'flex', flexDirection: 'column', justifyContent: 'center',
        position: 'relative', overflow: 'hidden', borderRight: '1px solid var(--border)'
      }}>
        <div style={{ position: 'absolute', top: '-20%', left: '-20%', width: 500, height: 500, background: 'radial-gradient(circle,rgba(91,79,233,0.18) 0%,transparent 65%)', borderRadius: '50%', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', bottom: '-15%', right: '-10%', width: 350, height: 350, background: 'radial-gradient(circle,rgba(0,194,203,0.1) 0%,transparent 65%)', borderRadius: '50%', pointerEvents: 'none' }} />
        <div style={{ position: 'relative', zIndex: 1 }}>
          <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.6rem', marginBottom: '3rem', textDecoration: 'none' }}>
            <div style={{ width: 40, height: 40, borderRadius: 12, background: 'var(--gradient-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem', boxShadow: '0 4px 20px rgba(91,79,233,0.5)' }}>🧠</div>
            <span style={{ fontSize: '1.4rem', fontWeight: 800, background: 'var(--gradient-primary)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text', letterSpacing: '-0.02em' }}>InclusiveLearn</span>
          </Link>
          <h2 style={{ fontSize: 'clamp(1.8rem,3vw,2.6rem)', fontWeight: 900, lineHeight: 1.15, marginBottom: '1rem', letterSpacing: '-0.03em', color: 'var(--text-primary)' }}>
            Join Thousands<br />of <span className="gradient-text">Learners</span>
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1rem', lineHeight: 1.7, marginBottom: '2.5rem', fontFamily: 'var(--font-secondary)', maxWidth: 380 }}>
            Start your free account and unlock accessible education with AI sign language, voice navigation, and smart tutoring.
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

      {/* Right — Form Panel */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2.5rem 2.5rem', background: 'var(--bg-primary)', overflowY: 'auto' }}>
        <div style={{ width: '100%', maxWidth: 440, padding: '1rem 0' }}>
          <div style={{ marginBottom: '1.75rem' }}>
            <h2 style={{ fontSize: '1.65rem', fontWeight: 800, marginBottom: '0.4rem', letterSpacing: '-0.02em' }}>Create Your Account 🚀</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', fontFamily: 'var(--font-secondary)' }}>Start your inclusive learning journey today. It's free!</p>
          </div>

          {error && (
            <div style={{ background: 'rgba(255,77,109,0.08)', border: '1px solid rgba(255,77,109,0.25)', borderRadius: 'var(--radius-md)', padding: '0.75rem 1rem', fontSize: '0.88rem', color: 'var(--accent)', marginBottom: '1.25rem', display: 'flex', gap: 8, fontFamily: 'var(--font-secondary)' }}>
              <i className="bi bi-exclamation-circle-fill"></i> {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {[
              { label: 'Full Name', icon: 'person', type: 'text', placeholder: 'Your full name', key: 'name' },
              { label: 'Email Address', icon: 'envelope', type: 'email', placeholder: 'you@example.com', key: 'email' },
            ].map(f => (
              <div key={f.key} style={{ marginBottom: '1.1rem' }}>
                <label className="form-label">{f.label}</label>
                <div className="input-wrapper">
                  <i className={`bi bi-${f.icon} input-icon`}></i>
                  <input type={f.type} className="form-control" placeholder={f.placeholder} value={form[f.key]} onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))} required />
                </div>
              </div>
            ))}

            <div style={{ marginBottom: '1.25rem' }}>
              <label className="form-label">Password</label>
              <div className="input-wrapper">
                <i className="bi bi-lock input-icon"></i>
                <input type="password" className="form-control" placeholder="Min 6 characters" value={form.password} onChange={e => setForm(p => ({ ...p, password: e.target.value }))} required minLength={6} />
              </div>
            </div>

            {/* Role */}
            <div style={{ marginBottom: '1.25rem' }}>
              <label className="form-label">I am a...</label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                {[
                  { val: 'student', icon: '🎓', label: 'Student', desc: 'I want to learn' },
                  { val: 'admin', icon: '🏫', label: 'Educator', desc: 'I want to teach' }
                ].map(r => (
                  <div key={r.val} onClick={() => setRole(r.val)} style={{
                    border: `1.5px solid ${role === r.val ? 'var(--primary)' : 'var(--border)'}`,
                    background: role === r.val ? 'rgba(91,79,233,0.08)' : 'transparent',
                    borderRadius: 'var(--radius-lg)', padding: '1rem', cursor: 'pointer',
                    textAlign: 'center', transition: 'var(--transition)'
                  }}>
                    <div style={{ fontSize: '1.75rem', marginBottom: 4 }}>{r.icon}</div>
                    <div style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-primary)' }}>{r.label}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontFamily: 'var(--font-secondary)' }}>{r.desc}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Preferences */}
            <div style={{ marginBottom: '1.5rem' }}>
              <label className="form-label">♿ Accessibility Preferences <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>(optional)</span></label>
              <div style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', overflow: 'hidden' }}>
                {PREFS.map((p, i) => (
                  <label key={p.key} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.7rem 1rem', cursor: 'pointer', borderBottom: i < PREFS.length - 1 ? '1px solid var(--border)' : 'none', transition: 'var(--transition)' }}>
                    <input type="checkbox" checked={prefs[p.key]} onChange={() => setPrefs(pr => ({ ...pr, [p.key]: !pr[p.key] }))} style={{ accentColor: 'var(--primary)', width: 16, height: 16, flexShrink: 0 }} />
                    <div>
                      <div style={{ fontSize: '0.88rem', fontWeight: 600 }}>{p.icon} {p.label}</div>
                      <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', fontFamily: 'var(--font-secondary)' }}>{p.desc}</div>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            <button type="submit" className="btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '0.9rem', fontSize: '1rem', marginBottom: '1rem' }} disabled={loading}>
              {loading ? <><span className="loading-spinner" style={{ width: 18, height: 18, borderWidth: 2 }}></span> Creating account...</> : <><i className="bi bi-person-check-fill"></i> Create Account</>}
            </button>
          </form>

          <p style={{ textAlign: 'center', fontSize: '0.88rem', color: 'var(--text-secondary)', fontFamily: 'var(--font-secondary)' }}>
            Already have an account? <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 700 }}>Sign in →</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
