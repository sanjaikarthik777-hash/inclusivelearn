import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Navbar from '../components/layout/Navbar'
import AccessibilityToolbar from '../components/ui/AccessibilityToolbar'
import { useAuth } from '../contexts/AuthContext'

/* ── Helpers ─────────────────────────────────────────────── */
const LEVEL_COLORS = {
  Beginner:     { bg: 'rgba(0, 226, 222, 0.08)', text: '#00E2DE', border: 'rgba(0, 226, 222, 0.2)' },
  Intermediate: { bg: 'rgba(245, 169, 50, 0.08)', text: '#F5A932', border: 'rgba(245, 169, 50, 0.2)' },
  Advanced:     { bg: 'rgba(254, 139, 179, 0.08)', text: '#FE8BB3', border: 'rgba(254, 139, 179, 0.2)' },
}

const LEARNING_PATHS = [
  { title: 'Music Production Basics', instructor: 'Hans Zimmer', rating: '4.9', reviews: '1.2k', students: '5.8k', img: 'https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?w=800&h=500&fit=crop', accent: '#7C6EF2' },
  { title: 'Financial Literacy 101',  instructor: 'Warren B.',   rating: '4.8', reviews: '850',  students: '3.2k', img: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=800&h=500&fit=crop', accent: '#00E2DE' },
  { title: 'Upgrade Creative Skills', instructor: 'Chris Do',    rating: '4.7', reviews: '2.4k', students: '12k',  img: 'https://images.unsplash.com/photo-1561070791-2526d30994b5?w=800&h=500&fit=crop', accent: '#F5A932' },
]

const FILTER_TABS = ['All', 'Beginner', 'Intermediate', 'Advanced']

/* ── Premium Circular Progress Ring ─────────────────────── */
function ProgressRing({ pct = 45, size = 120, stroke = 4 }) {
  const r = (size - stroke) / 2
  const circ = 2 * Math.PI * r
  const dashOffset = circ - (pct / 100) * circ
  return (
    <div style={{ position: 'relative', width: size, height: size, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      {/* Subtle background glow */}
      <div style={{ position: 'absolute', inset: 10, borderRadius: '50%', background: 'var(--gradient-primary)', filter: 'blur(15px)', opacity: 0.15 }} />
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)', position: 'absolute' }}>
        <circle cx={size/2} cy={size/2} r={r} fill="rgba(0,0,0,0.2)" stroke="rgba(255,255,255,0.04)" strokeWidth={stroke} />
        <circle
          cx={size/2} cy={size/2} r={r} fill="none" stroke="url(#luxGradient)" strokeWidth={stroke}
          strokeDasharray={circ} strokeDashoffset={dashOffset} strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 2s cubic-bezier(0.2, 0.8, 0.2, 1)' }}
        />
        <defs>
          <linearGradient id="luxGradient" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#00E2DE" />
            <stop offset="50%" stopColor="#7C6EF2" />
            <stop offset="100%" stopColor="#FE8BB3" />
          </linearGradient>
        </defs>
      </svg>
      {/* Inner Label */}
      <div style={{ position: 'relative', zIndex: 1, textAlign: 'center' }}>
        <div style={{ fontSize: '1.6rem', fontWeight: 300, fontFamily: 'var(--font-display)', color: '#FFF', letterSpacing: '-1px', lineHeight: 1 }}>{pct}<span style={{ fontSize: '1rem', color: 'rgba(255,255,255,0.5)' }}>%</span></div>
      </div>
    </div>
  )
}

/* ── Floating Mini Course Bar ───────────────────────────── */
function MiniCourseBar({ courses }) {
  const [visible, setVisible] = useState(true)
  if (!visible || courses.length === 0) return null
  return (
    <div className="fade-in-up" style={{
      position: 'fixed', bottom: '2rem', left: '50%', transform: 'translateX(-50%)', zIndex: 800,
      background: 'rgba(5, 5, 10, 0.85)', backdropFilter: 'blur(40px) saturate(150%)', WebkitBackdropFilter: 'blur(40px) saturate(150%)',
      borderRadius: '100px', display: 'flex', alignItems: 'center', gap: '0.5rem',
      padding: '0.4rem 0.5rem', boxShadow: '0 30px 60px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.06)',
      width: 'max-content', maxWidth: '95vw', overflowX: 'auto', animationDelay: '1.2s'
    }}>
      {courses.slice(0, 2).map((c, i) => (
        <Link key={c._id} to={`/course-video?id=${c._id}`} style={{
          display: 'flex', alignItems: 'center', gap: '1rem',
          background: i === 0 ? 'rgba(255,255,255,0.03)' : 'transparent',
          borderRadius: '100px', padding: i === 0 ? '0.2rem 1rem 0.2rem 0.2rem' : '0.4rem 1.2rem', textDecoration: 'none',
          transition: 'all 0.4s ease', flexShrink: 0
        }}>
          {i === 0 && (
            <div style={{ width: 44, height: 44, borderRadius: '50%', overflow: 'hidden', flexShrink: 0, position: 'relative' }}>
              <img src={c.thumbnail || 'https://images.unsplash.com/photo-1509228468518-180dd4864904?w=100&h=100&fit=crop'} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.3)' }}>
                <i className="bi bi-play-fill" style={{ color: '#FFF', fontSize: '1.2rem' }}></i>
              </div>
            </div>
          )}
          <div>
            <div style={{ fontSize: '0.8rem', fontWeight: i === 0 ? 500 : 400, fontFamily: 'var(--font-display)', color: i === 0 ? '#FFF' : 'rgba(255,255,255,0.6)', maxWidth: 180, overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis', letterSpacing: '0.2px' }}>{c.title}</div>
            {i === 0 && <div style={{ fontSize: '0.65rem', color: '#00E2DE', fontWeight: 600, letterSpacing: '0.5px', marginTop: 2, textTransform: 'uppercase' }}>Now Playing</div>}
          </div>
        </Link>
      ))}
      <div style={{ width: 1, height: 20, background: 'rgba(255,255,255,0.08)', margin: '0 0.5rem' }} />
      <button onClick={() => setVisible(false)} style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.4)', cursor: 'pointer', fontSize: '1.2rem', padding: '0 0.5rem 0 0', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'color 0.3s' }} onMouseEnter={e => e.currentTarget.style.color = '#FFF'} onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,255,255,0.4)'}>
        <i className="bi bi-x"></i>
      </button>
    </div>
  )
}

export default function Home() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeFilter, setActiveFilter] = useState('All')
  const [heroCourse, setHeroCourse] = useState(null)
  
  // Interaction states for sleek hover effects
  const [hoveredPath, setHoveredPath] = useState(null)
  const [hoveredCard, setHoveredCard] = useState(null)
  const [heroHovered, setHeroHovered] = useState(false)

  useEffect(() => {
    fetch('/api/courses')
      .then(r => r.json())
      .then(data => {
        setCourses(data)
        setHeroCourse(data[0] || null)
        setTimeout(() => setLoading(false), 300)
      })
      .catch(() => setLoading(false))
  }, [])

  const filteredCourses = activeFilter === 'All'
    ? courses
    : courses.filter(c => c.level === activeFilter)

  const displayCourses = filteredCourses.slice(0, 6)

  return (
    <div style={{ display: 'flex', minHeight: '100vh', width: '100%' }}>
      <Navbar variant="sidebar" />
      <div style={{ flex: 1, position: 'relative', display: 'flex', flexDirection: 'column' }}>
      {/* ── ULTRA-PREMIUM AMBIENT BACKGROUND ──────────────── */}
      <div style={{ position: 'fixed', inset: 0, zIndex: -1, background: '#05030A', overflow: 'hidden' }}>
        {/* Soft, diffuse auroras */}
        <div style={{ position: 'absolute', top: '-20%', left: '-10%', width: '70vw', height: '70vw', background: 'radial-gradient(circle, rgba(124, 110, 242, 0.08) 0%, transparent 60%)', filter: 'blur(120px)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', bottom: '-20%', right: '-10%', width: '70vw', height: '70vw', background: 'radial-gradient(circle, rgba(0, 226, 222, 0.05) 0%, transparent 60%)', filter: 'blur(150px)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', top: '30%', left: '40%', width: '80vw', height: '50vh', background: 'radial-gradient(ellipse, rgba(254, 139, 179, 0.03) 0%, transparent 70%)', filter: 'blur(180px)', pointerEvents: 'none', transform: 'rotate(-15deg)' }} />
        {/* Cinematic noise overlay */}
        <div className="scanline-overlay" style={{ opacity: 0.15, mixBlendMode: 'soft-light' }} />
      </div>

      {/* ── MAIN DASHBOARD ARCHITECTURE ────────────────────── */}
      <div style={{ maxWidth: 1400, margin: '0 auto', padding: '3rem 2.5rem 10rem', minHeight: '100vh', position: 'relative', zIndex: 1, boxSizing: 'border-box' }}>

        {/* ══════════════════════════════════════════════
            HERO BANNER — Cinematic Glassmorphism
        ══════════════════════════════════════════════ */}
        <div 
          className="fade-in-up"
          onMouseEnter={() => setHeroHovered(true)}
          onMouseLeave={() => setHeroHovered(false)}
          style={{
            position: 'relative', borderRadius: '32px', overflow: 'hidden',
            background: 'rgba(15, 12, 25, 0.65)',
            backdropFilter: 'blur(40px) saturate(120%)', WebkitBackdropFilter: 'blur(40px) saturate(120%)',
            boxShadow: heroHovered ? '0 40px 100px -20px rgba(0,0,0,0.8), inset 0 1px 0 rgba(255,255,255,0.1)' : '0 30px 80px -20px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.06)',
            marginBottom: '4rem', padding: '4rem 4rem',
            display: 'grid', gridTemplateColumns: '1fr auto', gap: '4rem',
            alignItems: 'center', minHeight: 340, transition: 'all 0.7s cubic-bezier(0.16, 1, 0.3, 1)'
          }}
        >
          {/* Subtle interior glow map */}
          <div style={{ position: 'absolute', inset: 0, opacity: heroHovered ? 1 : 0.4, transition: 'opacity 1s ease', background: 'radial-gradient(circle at 80% 20%, rgba(124,110,242,0.1) 0%, transparent 50%), radial-gradient(circle at 20% 80%, rgba(0,226,222,0.05) 0%, transparent 50%)', pointerEvents: 'none' }} />

          {/* Hero Left Content */}
          <div style={{ position: 'relative', zIndex: 2 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '2.5rem', marginBottom: '2rem' }}>
              
              <div style={{ flexShrink: 0 }}>
                <ProgressRing pct={45} size={140} stroke={3} />
              </div>

              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
                  <div style={{ height: 1, width: 24, background: 'rgba(255,255,255,0.3)' }} />
                  <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: '2px' }}>Resume Course</span>
                </div>
                <h1 style={{ fontSize: 'clamp(2.5rem, 4vw, 3.8rem)', fontWeight: 300, fontFamily: 'var(--font-display)', color: '#FFF', lineHeight: 1.1, marginBottom: '1rem', letterSpacing: '-0.04em' }}>
                  {heroCourse?.title || 'Computer Science & Coding'}
                </h1>
                <p style={{ fontSize: '1rem', color: 'rgba(255,255,255,0.5)', marginBottom: '2rem', maxWidth: 520, lineHeight: 1.6, fontWeight: 300 }}>
                  {heroCourse?.description || 'Master advanced problem-solving with cutting-edge AI-driven inclusive tools designed for brilliance.'}
                </p>
                <Link
                  to={heroCourse ? `/course-video?id=${heroCourse._id}` : '/courses'}
                  style={{
                    display: 'inline-flex', alignItems: 'center', gap: '0.75rem',
                    background: '#FFF', color: '#05030A',
                    padding: '0.85rem 2.25rem', borderRadius: '100px', fontWeight: 500,
                    fontSize: '0.95rem', textDecoration: 'none',
                    boxShadow: heroHovered ? '0 15px 35px rgba(255,255,255,0.2)' : '0 10px 25px rgba(255,255,255,0.1)',
                    transition: 'all 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
                    letterSpacing: '0.5px'
                  }}
                  onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.02)'}
                  onMouseLeave={e => e.currentTarget.style.transform = 'none'}
                >
                  <i className="bi bi-play-fill" style={{ fontSize: '1.2rem' }}></i> Start Learning
                </Link>
              </div>
            </div>
          </div>

          {/* Hero Right — Instructor Card */}
          <div style={{ position: 'relative', zIndex: 2, display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '2rem' }}>
            <div style={{
              background: 'rgba(255,255,255,0.02)', backdropFilter: 'blur(30px)', WebkitBackdropFilter: 'blur(30px)',
              borderRadius: '24px', padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1.25rem',
              boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.05), 0 20px 40px rgba(0,0,0,0.5)', minWidth: 280,
              position: 'relative', overflow: 'hidden'
            }}>
              {/* Internal subtle glow */}
              <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '40%', background: 'linear-gradient(180deg, rgba(255,255,255,0.03) 0%, transparent 100%)', pointerEvents: 'none' }} />
              
              <div style={{ position: 'relative' }}>
                <div style={{ position: 'absolute', inset: -4, borderRadius: '50%', background: 'var(--gradient-primary)', opacity: 0.3, filter: 'blur(10px)', zIndex: 0 }} />
                <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'url(https://images.unsplash.com/photo-1568602471122-7832951cc4c5?w=100&h=100&fit=crop) center/cover', position: 'relative', zIndex: 1, boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.2)' }} />
              </div>
              <div>
                <div style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '2px', fontWeight: 600, marginBottom: '4px' }}>Instructor</div>
                <div style={{ fontSize: '1.1rem', fontWeight: 400, fontFamily: 'var(--font-display)', color: '#FFF', letterSpacing: '0.2px' }}>{heroCourse?.instructor || 'Arjun Singh'}</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '4px' }}>
                  <i className="bi bi-star-fill" style={{ color: '#F5A932', fontSize: '0.75rem' }}></i>
                  <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'rgba(255,255,255,0.8)' }}>8.8</span>
                  <span style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.3)' }}>• 17k views</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ══════════════════════════════════════════════
            ROW 2 — Smart Discover & Curated Paths
        ══════════════════════════════════════════════ */}
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(350px, 420px) 1fr', gap: '2.5rem', marginBottom: '5rem' }}>

          {/* ── AI Recommendation Card ──────────── */}
          <div className="fade-in-up" style={{ animationDelay: '0.1s' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
              <i className="bi bi-stars" style={{ color: 'var(--primary)', fontSize: '1.25rem' }}></i>
              <h2 style={{ fontSize: '1.3rem', fontWeight: 400, fontFamily: 'var(--font-display)', color: '#FFF', letterSpacing: '-0.02em', margin: 0 }}>
                Smart <span style={{ color: 'rgba(255,255,255,0.4)' }}>Discover</span>
              </h2>
            </div>
            
            <div style={{
              background: 'linear-gradient(160deg, rgba(20, 16, 40, 0.5) 0%, rgba(10, 8, 25, 0.8) 100%)',
              borderRadius: '28px', padding: '2.5rem', 
              boxShadow: '0 20px 50px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.05)',
              position: 'relative', overflow: 'hidden', height: 'calc(100% - 3.5rem)'
            }}>
              <div style={{ position: 'absolute', top: 0, right: 0, width: 200, height: 200, background: 'radial-gradient(circle, rgba(124,110,242,0.1) 0%, transparent 70%)', filter: 'blur(30px)', pointerEvents: 'none' }} />
              
              <div style={{ position: 'relative', zIndex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1.5rem', marginBottom: '2.5rem' }}>
                  <div style={{
                    width: 64, height: 64, borderRadius: '20px',
                    background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    boxShadow: 'inset 0 2px 10px rgba(255,255,255,0.02)'
                  }}>
                    <i className="bi bi-fingerprint" style={{ fontSize: '2rem', color: '#FFF', opacity: 0.8 }}></i>
                  </div>
                  <div>
                    <div style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '2px', fontWeight: 600, marginBottom: '6px' }}>Curated for you</div>
                    <div style={{ fontSize: '1.25rem', fontWeight: 300, fontFamily: 'var(--font-display)', color: '#FFF', lineHeight: 1.3 }}>Music Theory &<br/>Production</div>
                  </div>
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', marginBottom: '2.5rem' }}>
                  {['Ableton', 'Studio', 'Theory'].map((tag) => (
                    <span key={tag} style={{
                      fontSize: '0.7rem', fontWeight: 500, letterSpacing: '0.5px',
                      padding: '0.4rem 1rem', borderRadius: '100px',
                      background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)',
                      color: 'rgba(255,255,255,0.6)'
                    }}>{tag}</span>
                  ))}
                </div>

                <Link to="/courses" style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.75rem',
                  background: 'rgba(255,255,255,0.03)', color: '#FFF', border: '1px solid rgba(255,255,255,0.1)',
                  padding: '1.1rem', borderRadius: '16px', fontWeight: 400, fontSize: '0.95rem',
                  textDecoration: 'none', transition: 'all 0.4s cubic-bezier(0.16, 1, 0.3, 1)'
                }}
                onMouseEnter={e => { e.currentTarget.style.background = '#FFF'; e.currentTarget.style.color = '#000'; }}
                onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.03)'; e.currentTarget.style.color = '#FFF'; }}
                >
                  Start Journey <i className="bi bi-arrow-right"></i>
                </Link>
              </div>
            </div>
          </div>

          {/* ── Learning Paths ──────────────────── */}
          <div className="fade-in-up" style={{ animationDelay: '0.2s' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
              <h2 style={{ fontSize: '1.3rem', fontWeight: 400, fontFamily: 'var(--font-display)', color: '#FFF', letterSpacing: '-0.02em', margin: 0 }}>
                Curated <span style={{ color: 'rgba(255,255,255,0.4)' }}>Paths</span>
              </h2>
              <Link to="/courses" style={{ fontSize: '0.8rem', fontWeight: 500, color: 'rgba(255,255,255,0.5)', textDecoration: 'none', transition: 'color 0.3s' }}
                    onMouseEnter={e => e.currentTarget.style.color = '#FFF'}
                    onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,255,255,0.5)'}>
                View All Collection
              </Link>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.5rem', height: 'calc(100% - 3.5rem)' }}>
              {LEARNING_PATHS.map((path, i) => (
                <div
                  key={path.title}
                  onMouseEnter={() => setHoveredPath(i)}
                  onMouseLeave={() => setHoveredPath(null)}
                  style={{
                    background: 'rgba(255,255,255,0.02)', backdropFilter: 'blur(20px)',
                    border: '1px solid rgba(255,255,255,0.05)',
                    borderRadius: '24px', overflow: 'hidden', cursor: 'pointer',
                    transition: 'all 0.6s cubic-bezier(0.16, 1, 0.3, 1)',
                    boxShadow: hoveredPath === i ? '0 30px 60px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.1)' : '0 10px 30px rgba(0,0,0,0.3)',
                    display: 'flex', flexDirection: 'column'
                  }}
                >
                  <div style={{ position: 'relative', height: 160, overflow: 'hidden' }}>
                    <img src={path.img} alt={path.title} style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 1s cubic-bezier(0.16, 1, 0.3, 1)', transform: hoveredPath === i ? 'scale(1.05)' : 'scale(1)' }} />
                    <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(0,0,0,0) 20%, rgba(5,3,10,0.9) 100%)' }} />
                  </div>

                  <div style={{ padding: '1.25rem 1.5rem', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', background: 'rgba(5,3,10,0.9)' }}>
                    <div style={{ fontSize: '1rem', fontWeight: 300, fontFamily: 'var(--font-display)', color: '#FFF', marginBottom: '1rem', lineHeight: 1.4 }}>{path.title}</div>
                    
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <span style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.5)' }}>{path.instructor}</span>
                      <span style={{ fontSize: '0.75rem', fontWeight: 400, color: 'rgba(255,255,255,0.8)', display: 'flex', alignItems: 'center', gap: '4px' }}><i className="bi bi-star-fill" style={{ color: path.accent, fontSize: '0.6rem' }}></i> {path.rating}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ══════════════════════════════════════════════
            ALL COURSES GRID
        ══════════════════════════════════════════════ */}
        <div className="fade-in-up" style={{ animationDelay: '0.3s' }}>
          
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2.5rem', flexWrap: 'wrap', gap: '1rem' }}>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 300, fontFamily: 'var(--font-display)', color: '#FFF', letterSpacing: '-0.02em', margin: 0 }}>
              The <span style={{ color: 'rgba(255,255,255,0.4)' }}>Collection</span>
            </h2>
            
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', background: 'rgba(255,255,255,0.02)', backdropFilter: 'blur(20px)', padding: '0.4rem', borderRadius: '100px', border: '1px solid rgba(255,255,255,0.05)' }}>
              {FILTER_TABS.map(tab => (
                <button key={tab} onClick={() => setActiveFilter(tab)} style={{
                  padding: '0.6rem 1.5rem', borderRadius: '100px', fontSize: '0.85rem', fontWeight: 500,
                  border: 'none',
                  background: activeFilter === tab ? 'rgba(255,255,255,0.1)' : 'transparent',
                  color: activeFilter === tab ? '#FFF' : 'rgba(255,255,255,0.5)',
                  cursor: 'pointer', transition: 'all 0.4s cubic-bezier(0.16, 1, 0.3, 1)', fontFamily: 'var(--font-primary)',
                  boxShadow: activeFilter === tab ? '0 5px 15px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.1)' : 'none'
                }}
                onMouseEnter={e => {
                  if (activeFilter !== tab) e.currentTarget.style.color = '#FFF'
                }}
                onMouseLeave={e => {
                  if (activeFilter !== tab) e.currentTarget.style.color = 'rgba(255,255,255,0.5)'
                }}
                >{tab}</button>
              ))}
            </div>
          </div>

          {loading ? (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '2rem' }}>
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} style={{ borderRadius: '24px', overflow: 'hidden', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.03)' }}>
                  <div className="skeleton" style={{ paddingBottom: '56.25%' /* 16:9 */ }} />
                  <div style={{ padding: '2rem 1.5rem' }}>
                    <div className="skeleton" style={{ height: 14, width: '70%', marginBottom: 16, borderRadius: 4 }} />
                    <div className="skeleton" style={{ height: 10, width: '90%', marginBottom: 8, borderRadius: 4 }} />
                    <div className="skeleton" style={{ height: 10, width: '50%', borderRadius: 4 }} />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '2rem' }}>
              {displayCourses.map((course, i) => {
                const level = course.level || 'Beginner'
                const lc = LEVEL_COLORS[level] || LEVEL_COLORS.Beginner
                const isHov = hoveredCard === i
                
                return (
                  <div
                    key={course._id}
                    className="fade-in-up"
                    onMouseEnter={() => setHoveredCard(i)}
                    onMouseLeave={() => setHoveredCard(null)}
                    onClick={() => navigate(`/course-video?id=${course._id}`)}
                    style={{
                      animationDelay: `${i * 0.1}s`,
                      position: 'relative',
                      background: isHov ? 'rgba(20, 16, 40, 0.45)' : 'rgba(255,255,255,0.015)', 
                      backdropFilter: 'blur(30px) saturate(150%)', WebkitBackdropFilter: 'blur(30px) saturate(150%)',
                      border: '1px solid',
                      borderColor: isHov ? lc.border : 'rgba(255,255,255,0.04)',
                      borderRadius: '28px', overflow: 'hidden',
                      transition: 'all 0.6s cubic-bezier(0.16, 1, 0.3, 1)',
                      boxShadow: isHov ? `0 40px 80px rgba(0,0,0,0.8), 0 0 40px ${lc.bg}, inset 0 1px 0 rgba(255,255,255,0.15)` : '0 10px 30px rgba(0,0,0,0.3)',
                      cursor: 'pointer', display: 'flex', flexDirection: 'column',
                      transform: isHov ? 'translateY(-10px) scale(1.02)' : 'none',
                      zIndex: isHov ? 10 : 1
                    }}
                  >
                    {/* Glowing background orb for hover effect */}
                    <div style={{ position: 'absolute', top: '-10%', right: '-10%', width: '60%', height: '60%', background: `radial-gradient(circle, ${lc.bg} 0%, transparent 70%)`, opacity: isHov ? 1 : 0, filter: 'blur(40px)', transition: 'opacity 0.8s ease', pointerEvents: 'none', zIndex: 0 }} />

                    {/* Cinematic Image (16:9 ratio via padding) */}
                    <div style={{ position: 'relative', paddingBottom: '56.25%', overflow: 'hidden', zIndex: 1 }}>
                      <img
                        src={course.thumbnail || 'https://images.unsplash.com/photo-1509228468518-180dd4864904?w=600&h=337&fit=crop'}
                        alt={course.title}
                        style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 1s cubic-bezier(0.16, 1, 0.3, 1), filter 1s ease', transform: isHov ? 'scale(1.1)' : 'scale(1)', filter: isHov ? 'brightness(1.1) contrast(1.1)' : 'brightness(1) contrast(1)' }}
                      />
                      <div style={{ position: 'absolute', inset: 0, background: isHov ? `linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(5,3,10,0.8) 100%)` : 'linear-gradient(180deg, rgba(0,0,0,0.2) 0%, rgba(5,3,10,0.95) 100%)', transition: 'background 0.6s ease' }} />

                      <div style={{ position: 'absolute', top: 16, left: 16, display: 'flex', gap: '0.5rem' }}>
                        <div style={{
                          background: isHov ? lc.bg : 'rgba(0,0,0,0.5)', border: `1px solid ${isHov ? lc.border : 'rgba(255,255,255,0.1)'}`, backdropFilter: 'blur(10px)',
                          padding: '0.35rem 0.8rem', borderRadius: '100px', color: isHov ? lc.text : '#FFF',
                          fontSize: '0.65rem', fontWeight: 600, letterSpacing: '1px', textTransform: 'uppercase',
                          transition: 'all 0.4s ease', boxShadow: isHov ? `0 0 15px ${lc.bg}` : 'none'
                        }}>{level}</div>
                        
                        {isHov && (
                           <div className="fade-in-up" style={{
                            background: 'rgba(255,255,255,0.1)', border: `1px solid rgba(255,255,255,0.2)`, backdropFilter: 'blur(10px)',
                            padding: '0.35rem 0.8rem', borderRadius: '100px', color: '#FFF',
                            fontSize: '0.65rem', fontWeight: 600, letterSpacing: '1px', display: 'flex', alignItems: 'center', gap: '4px'
                          }}>
                            <i className="bi bi-stars" style={{ color: '#00E2DE' }}></i> AI
                          </div>
                        )}
                      </div>

                      <div style={{ position: 'absolute', top: 16, right: 16, display: 'flex', gap: '0.4rem', transition: 'opacity 0.4s', opacity: isHov ? 0.2 : 1 }}>
                        {['🤟', '🔊'].map(icon => (
                          <div key={icon} style={{ width: 32, height: 32, borderRadius: '50%', background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(255,255,255,0.1)', backdropFilter: 'blur(10px)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', color: 'white' }}>{icon}</div>
                        ))}
                      </div>

                      {/* Premium Play Icon overlay */}
                      <div style={{
                        position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
                        opacity: isHov ? 1 : 0, transition: 'all 0.5s ease', background: 'rgba(5,3,10,0.2)'
                      }}>
                        <div style={{
                          width: 60, height: 60, borderRadius: '50%', background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.4)',
                          display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#FFF', fontSize: '1.5rem',
                          transform: isHov ? 'scale(1)' : 'scale(0.8)', transition: 'transform 0.5s cubic-bezier(0.16, 1, 0.3, 1)',
                          boxShadow: '0 10px 30px rgba(0,0,0,0.5), inset 0 2px 10px rgba(255,255,255,0.2)'
                        }}>
                          <i className="bi bi-play-fill" style={{ marginLeft: 4 }}></i>
                        </div>
                      </div>
                    </div>

                    {/* Content Details */}
                    <div style={{ padding: '1.75rem', flex: 1, display: 'flex', flexDirection: 'column', position: 'relative', zIndex: 1 }}>
                      <h3 style={{ fontSize: '1.25rem', fontWeight: 400, fontFamily: 'var(--font-display)', color: isHov ? '#FFF' : 'rgba(255,255,255,0.9)', marginBottom: '0.75rem', lineHeight: 1.4, letterSpacing: '-0.3px', transition: 'color 0.4s' }}>
                        {course.title}
                      </h3>
                      
                      <p style={{ fontSize: '0.9rem', color: isHov ? 'rgba(255,255,255,0.6)' : 'rgba(255,255,255,0.4)', lineHeight: 1.6, marginBottom: '2rem', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', transition: 'color 0.4s' }}>
                        {course.description}
                      </p>

                      <div style={{ marginTop: 'auto', paddingTop: '1.5rem', borderTop: isHov ? `1px solid ${lc.border}` : '1px solid rgba(255,255,255,0.05)', transition: 'border-color 0.6s' }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                            <div style={{ 
                              width: 36, height: 36, borderRadius: '50%', overflow: 'hidden', 
                              background: 'var(--gradient-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', 
                              color: '#FFF', fontSize: '0.9rem', fontWeight: 600,
                              boxShadow: isHov ? '0 5px 15px rgba(124,110,242,0.4)' : 'none', transition: 'box-shadow 0.4s'
                            }}>
                              {(course.instructor || 'A').charAt(0).toUpperCase()}
                            </div>
                            <span style={{ fontSize: '0.9rem', color: isHov ? '#FFF' : 'rgba(255,255,255,0.7)', fontWeight: 500, transition: 'color 0.4s' }}>{course.instructor || 'AI Tutor'}</span>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: isHov ? 'rgba(255,255,255,0.8)' : 'rgba(255,255,255,0.5)', fontSize: '0.85rem', transition: 'color 0.4s', fontWeight: 500, background: 'rgba(255,255,255,0.05)', padding: '0.3rem 0.6rem', borderRadius: '8px' }}>
                            <i className="bi bi-clock" style={{ fontSize: '0.8rem' }}></i> {course.duration || '4h 15m'}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}

          {!loading && displayCourses.length === 0 && (
            <div style={{ textAlign: 'center', padding: '6rem 2rem' }}>
              <div style={{ fontSize: '3rem', marginBottom: '1.5rem', opacity: 0.5 }}>✧</div>
              <h3 style={{ fontSize: '1.5rem', fontWeight: 300, fontFamily: 'var(--font-display)', color: '#FFF', marginBottom: '0.5rem' }}>No courses in this filter</h3>
              <p style={{ color: 'rgba(255,255,255,0.4)', marginBottom: '2rem' }}>Explore our other refined paths.</p>
              <button onClick={() => setActiveFilter('All')} style={{ background: 'transparent', border: '1px solid rgba(255,255,255,0.2)', color: '#FFF', padding: '0.6rem 2rem', borderRadius: '100px', cursor: 'pointer' }}>Reset Collection</button>
            </div>
          )}

        </div>
      </div>

      <MiniCourseBar courses={courses} />
      <AccessibilityToolbar />
      </div>
    </div>
  )
}
