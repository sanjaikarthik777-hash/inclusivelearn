import { Link } from 'react-router-dom'

const NAV_LINKS = [
  { to: '/courses', label: 'Courses' },
  { to: '/ai-tutor', label: 'AI Tutor' },
  { to: '/study-plan', label: 'Study Plan' },
  { to: '/register', label: 'Sign Up' },
]

const ACCESS_FEATURES = ['🤟 Deaf Mode', '👁 Blind Mode', '🎤 Voice Nav', '◑ High Contrast', 'Aᴬ Large Font']

export default function Footer() {
  return (
    <footer style={{ background: 'var(--bg-secondary)', borderTop: '1px solid var(--border)', padding: '4rem 0 2rem' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 1.5rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))', gap: '2.5rem', marginBottom: '3rem' }}>

          {/* Brand */}
          <div style={{ gridColumn: 'span 1' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
              <div style={{ width: 32, height: 32, borderRadius: 9, background: 'var(--gradient-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.95rem' }}>🧠</div>
              <span style={{ fontSize: '1.25rem', fontWeight: 800, background: 'var(--gradient-primary)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text', letterSpacing: '-0.02em' }}>InclusiveLearn</span>
            </div>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', lineHeight: 1.7, marginBottom: '1.25rem', maxWidth: 240, fontFamily: 'var(--font-secondary)' }}>
              AI-powered inclusive education platform built for deaf and blind learners. Equal access for everyone.
            </p>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              {['twitter-x', 'linkedin', 'youtube', 'github'].map(icon => (
                <a key={icon} href="#" aria-label={icon} style={{ width: 34, height: 34, borderRadius: '50%', background: 'var(--bg-card)', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)', transition: 'var(--transition)' }}
                  onMouseEnter={e => { e.currentTarget.style.background = 'var(--gradient-primary)'; e.currentTarget.style.color = 'white'; e.currentTarget.style.borderColor = 'transparent'; e.currentTarget.style.transform = 'translateY(-3px)'; }}
                  onMouseLeave={e => { e.currentTarget.style.background = 'var(--bg-card)'; e.currentTarget.style.color = 'var(--text-secondary)'; e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.transform = 'none'; }}>
                  <i className={`bi bi-${icon}`} style={{ fontSize: '0.85rem' }}></i>
                </a>
              ))}
            </div>
          </div>

          {/* Platform */}
          <div>
            <h6 style={{ fontWeight: 700, marginBottom: '1rem', fontSize: '0.82rem', textTransform: 'uppercase', letterSpacing: '1.5px', color: 'var(--text-muted)' }}>Platform</h6>
            {NAV_LINKS.map(l => (
              <Link key={l.to} to={l.to} style={{ display: 'block', color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '0.6rem', textDecoration: 'none', fontFamily: 'var(--font-secondary)', transition: 'color 0.2s' }}
                onMouseEnter={e => e.currentTarget.style.color = 'var(--primary)'}
                onMouseLeave={e => e.currentTarget.style.color = 'var(--text-secondary)'}>
                {l.label}
              </Link>
            ))}
          </div>

          {/* Accessibility */}
          <div>
            <h6 style={{ fontWeight: 700, marginBottom: '1rem', fontSize: '0.82rem', textTransform: 'uppercase', letterSpacing: '1.5px', color: 'var(--text-muted)' }}>Accessibility</h6>
            {ACCESS_FEATURES.map(f => (
              <p key={f} style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '0.6rem', fontFamily: 'var(--font-secondary)' }}>{f}</p>
            ))}
          </div>

          {/* CTA */}
          <div>
            <h6 style={{ fontWeight: 700, marginBottom: '1rem', fontSize: '0.82rem', textTransform: 'uppercase', letterSpacing: '1.5px', color: 'var(--text-muted)' }}>Get Started</h6>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginBottom: '1.25rem', lineHeight: 1.6, fontFamily: 'var(--font-secondary)' }}>Join 50,000+ students already learning with InclusiveLearn.</p>
            <Link to="/register" className="btn-primary" style={{ padding: '0.65rem 1.25rem', fontSize: '0.88rem' }}>
              <i className="bi bi-rocket-takeoff-fill"></i> Create Free Account
            </Link>
          </div>
        </div>

        {/* Bottom bar */}
        <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', margin: 0, fontFamily: 'var(--font-secondary)' }}>© 2024 InclusiveLearn. All rights reserved.</p>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', margin: 0, fontFamily: 'var(--font-secondary)' }}>Made with ❤️ for inclusive education worldwide</p>
        </div>
      </div>
    </footer>
  )
}
