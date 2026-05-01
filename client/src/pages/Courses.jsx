import { useState, useEffect, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { useTheme } from '../contexts/ThemeContext'
import { useLocation } from 'react-router-dom'
import Navbar from '../components/layout/Navbar'

/* ─── Sample progress data ─── */
const PROGRESS = { course001: 72, course002: 38, course004: 45, course010: 90 }

/* ─── Level color map ─── */
const LVL = {
  Beginner:     { bg: 'rgba(0,226,222,.15)', color: '#00E2DE', border: 'rgba(0,226,222,.4)' },
  Intermediate: { bg: 'rgba(245,169,50,.15)', color: '#F5A932', border: 'rgba(245,169,50,.4)' },
  Advanced:     { bg: 'rgba(254,139,179,.15)', color: '#FE8BB3', border: 'rgba(254,139,179,.4)' },
}

const FILTER_TABS = ['All', 'Beginner', 'Intermediate', 'Advanced', '< 2 Hrs', '3 Rewards']

/* ─────────────────────────────────────────────
   CIRCULAR PROGRESS RING
───────────────────────────────────────────── */
function Ring({ pct = 0, size = 90, stroke = 7, glow = '#7C6EF2' }) {
  const r = (size - stroke * 2) / 2
  const circ = 2 * Math.PI * r
  const off = circ - (pct / 100) * circ
  return (
    <svg width={size} height={size} style={{ transform: 'rotate(-90deg)', filter: `drop-shadow(0 0 8px ${glow}88)` }}>
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="rgba(255,255,255,.08)" strokeWidth={stroke} />
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={`url(#rg-${size})`} strokeWidth={stroke}
        strokeDasharray={circ} strokeDashoffset={off} strokeLinecap="round"
        style={{ transition: 'stroke-dashoffset 1.4s cubic-bezier(.4,0,.2,1)' }} />
      <defs>
        <linearGradient id={`rg-${size}`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#7C6EF2" />
          <stop offset="100%" stopColor="#00E2DE" />
        </linearGradient>
      </defs>
      <g transform={`rotate(90,${size/2},${size/2})`}>
        <text x="50%" y="46%" textAnchor="middle" dominantBaseline="middle"
          fill="white" fontSize={size < 80 ? 13 : 17} fontWeight="900" fontFamily="Space Grotesk,sans-serif">{pct}%</text>
      </g>
    </svg>
  )
}

/* ─────────────────────────────────────────────
   MINI PROGRESS BAR
───────────────────────────────────────────── */
function Bar({ pct }) {
  const ref = useRef(null)
  useEffect(() => {
    if (!ref.current) return
    ref.current.style.width = '0%'
    const t = setTimeout(() => { if (ref.current) ref.current.style.width = `${pct}%` }, 200)
    return () => clearTimeout(t)
  }, [pct])
  return (
    <div style={{ height: 4, background: 'rgba(255,255,255,.08)', borderRadius: 99, overflow: 'hidden' }}>
      <div ref={ref} style={{ height: '100%', background: 'linear-gradient(90deg,#7C6EF2,#00E2DE)', borderRadius: 99, transition: 'width 1.2s cubic-bezier(.4,0,.2,1)' }} />
    </div>
  )
}

/* ─────────────────────────────────────────────
   LEVEL BADGE
───────────────────────────────────────────── */
function Badge({ level }) {
  const s = LVL[level] || LVL.Beginner
  return (
    <span style={{ fontSize: '0.6rem', fontWeight: 900, textTransform: 'uppercase', letterSpacing: 1,
      background: s.bg, color: s.color, border: `1px solid ${s.border}`,
      padding: '0.18rem 0.6rem', borderRadius: 99 }}>{level}</span>
  )
}

/* ─────────────────────────────────────────────
   SMALL COURSE CARD (sidebar list)
───────────────────────────────────────────── */
function SideCard({ course }) {
  const pct = PROGRESS[course._id] || 0
  return (
    <Link to={`/course-video?id=${course._id}`} style={{ textDecoration: 'none',
      display: 'flex', gap: '0.75rem', alignItems: 'center',
      padding: '0.75rem', borderRadius: 14,
      background: 'rgba(255,255,255,.03)', border: '1px solid rgba(255,255,255,.07)',
      transition: 'all .3s ease', cursor: 'pointer' }}
      onMouseEnter={e => { e.currentTarget.style.background = 'rgba(124,110,242,.1)'; e.currentTarget.style.borderColor = 'rgba(124,110,242,.4)' }}
      onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,.03)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,.07)' }}
    >
      <div style={{ width: 52, height: 42, borderRadius: 10, overflow: 'hidden', flexShrink: 0, background: '#08081a' }}>
        <img src={course.thumbnail} alt={course.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: '0.78rem', fontWeight: 800, color: 'white', lineHeight: 1.3,
          overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', marginBottom: 4 }}>{course.title}</div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.62rem', color: 'rgba(255,255,255,.4)', fontWeight: 700, marginBottom: 4 }}>
          <span>{course.instructor?.split(' ').slice(-1)[0]}</span>
          <span style={{ color: '#00E2DE' }}>{pct > 0 ? `${pct}%` : `★ ${course.rating}`}</span>
        </div>
        {pct > 0 && <Bar pct={pct} />}
      </div>
    </Link>
  )
}

/* ─────────────────────────────────────────────
   LEARNING PATH CARD
───────────────────────────────────────────── */
function PathCard({ course }) {
  const [hov, setHov] = useState(false)
  return (
    <Link to={`/course-video?id=${course._id}`} style={{ textDecoration: 'none', flexShrink: 0, width: 190 }}
      onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}>
      <div style={{
        borderRadius: 16, overflow: 'hidden', background: 'rgba(20,20,50,.8)',
        border: `1px solid ${hov ? 'rgba(124,110,242,.8)' : 'rgba(255,255,255,.08)'}`,
        boxShadow: hov ? '0 12px 40px rgba(124,110,242,.4)' : '0 4px 20px rgba(0,0,0,.5)',
        transition: 'all .4s cubic-bezier(.175,.885,.32,1.275)',
        transform: hov ? 'translateY(-6px) scale(1.03)' : 'none'
      }}>
        <div style={{ position: 'relative', width: '100%', paddingBottom: '58%', overflow: 'hidden', background: '#060618' }}>
          <img src={course.thumbnail} alt={course.title} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', transition: 'transform .5s ease', transform: hov ? 'scale(1.1)' : 'scale(1)' }} />
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg,transparent 30%,rgba(0,0,0,.85))' }} />
          <Badge level={course.level} />
          <div style={{ position: 'absolute', top: 8, left: 8 }}><Badge level={course.level} /></div>
        </div>
        <div style={{ padding: '0.85rem' }}>
          <div style={{ fontSize: '0.85rem', fontWeight: 800, color: 'white', lineHeight: 1.3, marginBottom: '0.5rem' }}>{course.title}</div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,.45)', fontFamily: 'DM Sans,sans-serif' }}>
              ★ {course.rating} · {course.instructor?.split(' ').slice(-1)[0]}
            </div>
            <div style={{ fontSize: '0.6rem', color: 'rgba(0,226,222,.8)', fontWeight: 700, background: 'rgba(0,226,222,.1)', border: '1px solid rgba(0,226,222,.25)', padding: '0.15rem 0.45rem', borderRadius: 99 }}>
              {course.duration}
            </div>
          </div>
        </div>
      </div>
    </Link>
  )
}

/* ─────────────────────────────────────────────
   MAIN COURSE CARD (grid)
───────────────────────────────────────────── */
function CourseGridCard({ course }) {
  const [hov, setHov] = useState(false)
  const pct = PROGRESS[course._id] || 0
  const lc  = LVL[course.level] || LVL.Beginner
  return (
    <Link to={`/course-video?id=${course._id}`} style={{ textDecoration: 'none', display: 'block', height: '100%' }}
      onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}>
      <div style={{
        position: 'relative',
        borderRadius: 28, overflow: 'hidden', 
        background: hov ? 'rgba(20, 16, 40, 0.45)' : 'rgba(255,255,255,0.015)',
        border: '1px solid', borderColor: hov ? lc.border : 'rgba(255,255,255,0.04)',
        boxShadow: hov ? `0 40px 80px rgba(0,0,0,0.8), 0 0 40px ${lc.bg}, inset 0 1px 0 rgba(255,255,255,0.15)` : '0 10px 30px rgba(0,0,0,0.3)',
        transition: 'all 0.6s cubic-bezier(0.16, 1, 0.3, 1)',
        transform: hov ? 'translateY(-10px) scale(1.02)' : 'none',
        backdropFilter: 'blur(30px) saturate(150%)', WebkitBackdropFilter: 'blur(30px) saturate(150%)',
        height: '100%', display: 'flex', flexDirection: 'column', zIndex: hov ? 10 : 1
      }}>
        {/* Glowing background orb for hover effect */}
        <div style={{ position: 'absolute', top: '-10%', right: '-10%', width: '60%', height: '60%', background: `radial-gradient(circle, ${lc.bg} 0%, transparent 70%)`, opacity: hov ? 1 : 0, filter: 'blur(40px)', transition: 'opacity 0.8s ease', pointerEvents: 'none', zIndex: 0 }} />

        {/* Thumbnail */}
        <div style={{ position: 'relative', width: '100%', paddingBottom: '56.25%', overflow: 'hidden', zIndex: 1, flexShrink: 0 }}>
          <img src={course.thumbnail} alt={course.title} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 1s cubic-bezier(0.16, 1, 0.3, 1), filter 1s ease', transform: hov ? 'scale(1.1)' : 'scale(1)', filter: hov ? 'brightness(1.1) contrast(1.1)' : 'brightness(1) contrast(1)' }} />
          <div style={{ position: 'absolute', inset: 0, background: hov ? `linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(5,3,10,0.8) 100%)` : 'linear-gradient(180deg, rgba(0,0,0,0.2) 0%, rgba(5,3,10,0.95) 100%)', transition: 'background 0.6s ease' }} />
          
          {/* Level badge */}
          <div style={{ position: 'absolute', top: 16, left: 16, display: 'flex', gap: '0.5rem' }}>
            <div style={{
              background: hov ? lc.bg : 'rgba(0,0,0,0.5)', border: `1px solid ${hov ? lc.border : 'rgba(255,255,255,0.1)'}`, backdropFilter: 'blur(10px)',
              padding: '0.35rem 0.8rem', borderRadius: 100, color: hov ? lc.color : '#FFF',
              fontSize: '0.65rem', fontWeight: 900, letterSpacing: '1px', textTransform: 'uppercase',
              transition: 'all 0.4s ease', boxShadow: hov ? `0 0 15px ${lc.bg}` : 'none'
            }}>{course.level}</div>
          </div>

          {/* Accessibility icons */}
          <div style={{ position: 'absolute', top: 16, right: 16, display: 'flex', gap: 6, transition: 'opacity 0.4s', opacity: hov ? 0.2 : 1 }}>
            {['🤟','📝','🔊'].map(ic => (
              <div key={ic} style={{ width: 32, height: 32, borderRadius: '50%', background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(255,255,255,0.1)', backdropFilter: 'blur(10px)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', color: 'white' }}>{ic}</div>
            ))}
          </div>

          {/* Duration badge */}
          <div style={{ position: 'absolute', bottom: 16, right: 16, transition: 'opacity 0.4s', opacity: hov ? 0.2 : 1, background: 'rgba(0,0,0,.65)', backdropFilter: 'blur(6px)', fontSize: '0.65rem', color: 'rgba(255,255,255,.85)', fontWeight: 700, padding: '0.2rem 0.6rem', borderRadius: 99, border: '1px solid rgba(255,255,255,.12)' }}>⏱ {course.duration}</div>

          {/* Play Icon overlay */}
          <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: hov ? 1 : 0, transition: 'all 0.5s ease', background: 'rgba(5,3,10,0.2)' }}>
            <div style={{ width: 60, height: 60, borderRadius: '50%', background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#FFF', fontSize: '1.5rem', transform: hov ? 'scale(1)' : 'scale(0.8)', transition: 'transform 0.5s cubic-bezier(0.16, 1, 0.3, 1)', boxShadow: '0 10px 30px rgba(0,0,0,0.5), inset 0 2px 10px rgba(255,255,255,0.2)' }}>
              <span style={{ marginLeft: 4 }}>▶</span>
            </div>
          </div>

          {pct > 0 && (
            <div style={{ position: 'absolute', bottom: 16, left: 16, display: 'flex', alignItems: 'center', gap: 6, background: 'rgba(124,110,242,.25)', backdropFilter: 'blur(8px)', padding: '0.4rem 0.8rem', borderRadius: 99, border: '1px solid rgba(124,110,242,.4)', boxShadow: '0 4px 15px rgba(0,0,0,.3)' }}>
              <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#7C6EF2', boxShadow: '0 0 6px #7C6EF2' }} />
              <span style={{ fontSize: '0.65rem', fontWeight: 800, color: '#B5B0FF' }}>{pct}% done</span>
            </div>
          )}
        </div>

        {/* Content */}
        <div style={{ padding: '1.75rem', flex: 1, display: 'flex', flexDirection: 'column', position: 'relative', zIndex: 1 }}>
          <div style={{ fontSize: '0.62rem', fontWeight: 900, textTransform: 'uppercase', letterSpacing: 2, color: hov ? '#00E2DE' : '#7C6EF2', marginBottom: 6, transition: 'color 0.4s' }}>{course.category}</div>
          <div style={{ fontSize: '1.25rem', fontWeight: 800, fontFamily: 'var(--font-display)', color: hov ? '#FFF' : 'rgba(255,255,255,0.9)', lineHeight: 1.3, marginBottom: '0.75rem', letterSpacing: '-0.3px', transition: 'color 0.4s' }}>{course.title}</div>
          <p style={{ fontSize: '0.9rem', color: hov ? 'rgba(255,255,255,0.6)' : 'rgba(255,255,255,0.4)', lineHeight: 1.6, marginBottom: '1.25rem', fontFamily: 'DM Sans,sans-serif', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', transition: 'color 0.4s' }}>{course.description}</p>

          {/* Tags */}
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: '1.5rem' }}>
            {(course.tags || []).slice(0, 3).map(t => (
              <span key={t} style={{ fontSize: '0.6rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: 0.8, background: hov ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.03)', color: hov ? '#FFF' : 'rgba(255,255,255,0.5)', border: `1px solid ${hov ? 'rgba(255,255,255,0.2)' : 'rgba(255,255,255,0.06)'}`, padding: '0.2rem 0.6rem', borderRadius: 99, transition: 'all 0.4s' }}>{t}</span>
            ))}
          </div>

          <div style={{ marginTop: 'auto', paddingTop: '1.5rem', borderTop: hov ? `1px solid ${lc.border}` : '1px solid rgba(255,255,255,0.05)', transition: 'border-color 0.6s' }}>
            {/* Instructor + rating row */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: pct > 0 ? '1rem' : 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'linear-gradient(135deg,#7C6EF2,#00E2DE)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 900, fontSize: '0.9rem', boxShadow: hov ? '0 5px 15px rgba(124,110,242,0.4)' : 'none', transition: 'box-shadow 0.4s' }}>{(course.instructor || 'A').charAt(0)}</div>
                <span style={{ fontSize: '0.9rem', color: hov ? '#FFF' : 'rgba(255,255,255,0.7)', fontWeight: 700, transition: 'color 0.4s' }}>{course.instructor}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', padding: '0.3rem 0.6rem', borderRadius: 8 }}>
                <span style={{ color: '#F4C542', fontSize: '0.8rem' }}>★</span>
                <span style={{ fontSize: '0.85rem', fontWeight: 800, color: 'white' }}>{course.rating}</span>
                <span style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.4)', fontWeight: 600 }}>({(course.enrolledCount || 0).toLocaleString()})</span>
              </div>
            </div>

            {/* Progress */}
            {pct > 0 && <div style={{ marginBottom: '0.5rem' }}><Bar pct={pct} /></div>}
            
            {/* CTA */}
            {pct > 0 && (
               <div style={{
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7, marginTop: '1rem',
                padding: '0.65rem', borderRadius: 12,
                background: hov ? 'linear-gradient(135deg,#7C6EF2,#00E2DE)' : 'rgba(124,110,242,.1)',
                color: hov ? 'white' : '#B5B0FF',
                border: `1px solid ${hov ? 'transparent' : 'rgba(124,110,242,.3)'}`,
                fontSize: '0.8rem', fontWeight: 800, transition: 'all .3s ease',
                boxShadow: hov ? '0 6px 24px rgba(124,110,242,.5)' : 'none'
              }}>
                ▶ Resume ({pct}%)
              </div>
            )}
          </div>
        </div>
      </div>
    </Link>
  )
}

/* ═══════════════════════════════════════════════
   MAIN PAGE
═══════════════════════════════════════════════ */
export default function Courses() {
  const { user, isLoggedIn, logout } = useAuth()
  const { theme, toggle } = useTheme()
  const navigate = useNavigate()
  const location = useLocation()
  const [allCourses, setAllCourses] = useState([])
  const [filtered, setFiltered] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('All')
  const [search, setSearch] = useState('')

  useEffect(() => {
    fetch('/api/courses').then(r => r.json()).then(d => { setAllCourses(d); setLoading(false) }).catch(() => setLoading(false))
  }, [])

  useEffect(() => {
    let r = [...allCourses]
    if (activeTab === 'Beginner') r = r.filter(c => c.level === 'Beginner')
    else if (activeTab === 'Intermediate') r = r.filter(c => c.level === 'Intermediate')
    else if (activeTab === 'Advanced') r = r.filter(c => c.level === 'Advanced')
    else if (activeTab === '< 2 Hrs') r = r.filter(c => parseFloat(c.duration) < 2)
    if (search.trim()) {
      const q = search.toLowerCase()
      r = r.filter(c => c.title.toLowerCase().includes(q) || c.description?.toLowerCase().includes(q))
    }
    setFiltered(r)
  }, [allCourses, activeTab, search])

  const inProgress = allCourses.filter(c => PROGRESS[c._id])
  const featuredCourse = inProgress[0] || allCourses[3] || allCourses[0]
  const featPct = featuredCourse ? PROGRESS[featuredCourse._id] || 0 : 0
  const featMinsLeft = featuredCourse ? Math.round(((100 - featPct) / 100) * (parseFloat(featuredCourse.duration) || 2) * 60) : 0
  const pathCourses = allCourses.filter(c => c.category === 'Arts' || c.category === 'Finance' || c.category === 'Business').slice(0, 6)
  const sideListCourses = allCourses.filter(c => PROGRESS[c._id]).slice(0, 4)
  const isActive = (path) => location.pathname === path

  /* ── GLOBAL PAGE STYLES ── */
  const PAGE_STYLE = `
    @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700;800;900&family=DM+Sans:wght@300;400;500;600;700&display=swap');
    .courses-page * { box-sizing: border-box; }
    .courses-page .hbar::-webkit-scrollbar { height: 3px; }
    .courses-page .hbar::-webkit-scrollbar-thumb { background: linear-gradient(90deg,#7C6EF2,#00E2DE); border-radius:2px; }
    .tab-btn { background:transparent; border:1px solid rgba(255,255,255,.12); color:rgba(255,255,255,.5); padding:0.4rem 1rem; border-radius:99px; font-size:0.78rem; font-weight:700; cursor:pointer; font-family:'Space Grotesk',sans-serif; transition:all .25s ease; white-space:nowrap; }
    .tab-btn:hover { border-color:rgba(124,110,242,.6); color:#B5B0FF; }
    .tab-btn.active { background:linear-gradient(135deg,#7C6EF2,#00E2DE); color:white; border-color:transparent; box-shadow:0 4px 16px rgba(124,110,242,.5); }
    .nav-item { color:rgba(255,255,255,.6); font-weight:600; font-size:0.9rem; text-decoration:none; padding:0.4rem 0.85rem; border-radius:99px; transition:all .25s ease; font-family:'Space Grotesk',sans-serif; }
    .nav-item:hover, .nav-item.active { color:white; }
    .nav-item.active { color:#B5B0FF; }
    .bottom-strip-card:hover { background:rgba(124,110,242,.2) !important; border-color:rgba(124,110,242,.6) !important; }
    @keyframes heroPulse { 0%,100%{box-shadow:0 0 40px rgba(124,110,242,.5),0 0 80px rgba(124,110,242,.2)} 50%{box-shadow:0 0 60px rgba(124,110,242,.8),0 0 120px rgba(124,110,242,.3)} }
    @keyframes robotFloat { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-8px)} }
    @keyframes dotPulse { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:.5;transform:scale(.8)} }
    .robot-float { animation: robotFloat 3s ease-in-out infinite; }
    .dot-animate { animation: dotPulse 1.5s ease-in-out infinite; }
  `

  return (
    <div style={{ display: 'flex', minHeight: '100vh', width: '100%' }}>
      <Navbar variant="sidebar" />
      <div className="courses-page" style={{ flex: 1, position: 'relative', display: 'flex', flexDirection: 'column', fontFamily: "'Space Grotesk',sans-serif", background: 'transparent', minHeight: '100vh', color: 'white' }}>
        <style>{PAGE_STYLE}</style>

        {/* ═══ TOP CONTROL BAR ═══ */}
        <nav style={{
          position: 'sticky', top: 0, zIndex: 1000,
          background: 'rgba(6,6,22,.92)', backdropFilter: 'blur(32px)',
          borderBottom: '1px solid rgba(255,255,255,.07)', padding: '0.75rem 0'
        }}>
          <div style={{ maxWidth: 1400, margin: '0 auto', padding: '0 1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '1rem' }}>
            {/* Right controls */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexShrink: 0 }}>
            {/* Search */}
            <div style={{ position: 'relative' }}>
              <i className="bi bi-search" style={{ position: 'absolute', left: '0.9rem', top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,.3)', fontSize: '0.82rem' }} />
              <input type="text" placeholder="Search…" value={search} onChange={e => setSearch(e.target.value)}
                style={{ background: 'rgba(255,255,255,.06)', border: '1px solid rgba(255,255,255,.1)', borderRadius: 99, color: 'white', padding: '0.5rem 1rem 0.5rem 2.3rem', fontSize: '0.82rem', width: 180, outline: 'none', fontFamily: "'Space Grotesk',sans-serif", transition: 'all .3s ease' }}
                onFocus={e => { e.target.style.borderColor = 'rgba(124,110,242,.6)'; e.target.style.boxShadow = '0 0 16px rgba(124,110,242,.2)' }}
                onBlur={e => { e.target.style.borderColor = 'rgba(255,255,255,.1)'; e.target.style.boxShadow = 'none' }}
              />
            </div>
            {isLoggedIn ? (
              <>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(124,110,242,.12)', border: '1px solid rgba(124,110,242,.3)', borderRadius: 99, padding: '0.35rem 0.85rem 0.35rem 0.35rem' }}>
                  <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'linear-gradient(135deg,#7C6EF2,#00E2DE)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 900, fontSize: '0.78rem' }}>{user?.name?.charAt(0)?.toUpperCase() || 'S'}</div>
                  <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'white' }}>{user?.name}</span>
                </div>
                <button onClick={() => { logout(); navigate('/') }} style={{ background: 'transparent', border: '1px solid rgba(255,255,255,.2)', color: 'rgba(255,255,255,.7)', borderRadius: 99, padding: '0.45rem 1rem', fontSize: '0.8rem', fontWeight: 700, cursor: 'pointer', fontFamily: "'Space Grotesk',sans-serif", transition: 'all .25s ease' }}
                  onMouseEnter={e => { e.target.style.borderColor = 'rgba(254,139,179,.6)'; e.target.style.color = '#FE8BB3' }}
                  onMouseLeave={e => { e.target.style.borderColor = 'rgba(255,255,255,.2)'; e.target.style.color = 'rgba(255,255,255,.7)' }}>
                  Logout
                </button>
              </>
            ) : (
              <Link to="/login" style={{ background: 'linear-gradient(135deg,#7C6EF2,#00E2DE)', color: 'white', borderRadius: 99, padding: '0.5rem 1.25rem', fontSize: '0.82rem', fontWeight: 800, textDecoration: 'none', boxShadow: '0 4px 16px rgba(124,110,242,.5)' }}>Sign In</Link>
            )}
            <button onClick={toggle} style={{ width: 34, height: 34, borderRadius: '50%', background: 'rgba(255,255,255,.06)', border: '1px solid rgba(255,255,255,.1)', color: 'white', cursor: 'pointer', fontSize: '0.9rem', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all .25s ease' }}
              onMouseEnter={e => e.currentTarget.style.borderColor = 'rgba(124,110,242,.6)'}
              onMouseLeave={e => e.currentTarget.style.borderColor = 'rgba(255,255,255,.1)'}>
              {theme === 'dark' ? '☀️' : '🌙'}
            </button>
          </div>
        </div>
      </nav>

      {/* ═══ MAIN CONTENT ═══ */}
      <div style={{ maxWidth: 1400, margin: '0 auto', padding: '1.5rem 1.5rem 6rem' }}>

        {/* ─── TOP SECTION: HERO + SIDEBAR ─── */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: '1.25rem', marginBottom: '1.5rem' }}>

          {/* HERO BANNER */}
          {featuredCourse && (
            <div style={{
              position: 'relative', borderRadius: 22, overflow: 'hidden',
              background: 'rgba(12,12,36,.85)', backdropFilter: 'blur(30px)',
              border: '1px solid rgba(124,110,242,.45)',
              boxShadow: '0 0 60px rgba(124,110,242,.3), 0 0 120px rgba(124,110,242,.1)',
              animation: 'heroPulse 4s ease-in-out infinite',
              minHeight: 240, display: 'flex', alignItems: 'stretch'
            }}>
              {/* Background gradient overlay */}
              <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(135deg,rgba(124,110,242,.2) 0%,rgba(0,226,222,.08) 100%)', pointerEvents: 'none' }} />
              {/* Glowing orbs */}
              <div style={{ position: 'absolute', top: '-20%', left: '-5%', width: 300, height: 300, background: 'radial-gradient(circle,rgba(124,110,242,.25),transparent 65%)', pointerEvents: 'none' }} />

              <div style={{ position: 'relative', zIndex: 2, display: 'flex', alignItems: 'center', width: '100%', padding: '1.75rem 2rem', gap: '1.5rem' }}>
                {/* Ring + time */}
                <div style={{ flexShrink: 0, textAlign: 'center' }}>
                  <Ring pct={featPct} size={100} stroke={8} />
                  <div style={{ marginTop: '0.6rem' }}>
                    <Link to={`/course-video?id=${featuredCourse._id}`} style={{
                      display: 'inline-block', background: 'linear-gradient(135deg,#7C6EF2,#00E2DE)',
                      color: 'white', borderRadius: 99, padding: '0.5rem 1.25rem',
                      fontWeight: 800, fontSize: '0.8rem', textDecoration: 'none',
                      boxShadow: '0 4px 20px rgba(124,110,242,.6)', whiteSpace: 'nowrap'
                    }}>{featPct > 0 ? '▶ Continue Path' : '▶ Start Now'}</Link>
                  </div>
                  <div style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,.45)', fontWeight: 700, marginTop: '0.5rem' }}>
                    {featMinsLeft > 0 ? `⏱ ${featMinsLeft} min left` : '⏱ New course'}
                  </div>
                </div>

                {/* Course info */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', marginBottom: '0.6rem' }}>
                    <Badge level={featuredCourse.level} />
                    <span style={{ fontSize: '0.6rem', fontWeight: 900, textTransform: 'uppercase', letterSpacing: 1.5, color: '#7C6EF2' }}>{featuredCourse.category}</span>
                  </div>
                  <h2 style={{ fontSize: 'clamp(1.3rem,2.5vw,1.9rem)', fontWeight: 900, color: 'white', lineHeight: 1.2, marginBottom: '0.5rem', letterSpacing: '-0.02em' }}>{featuredCourse.title}</h2>
                  <p style={{ fontSize: '0.82rem', color: 'rgba(255,255,255,.5)', lineHeight: 1.6, marginBottom: '1rem', fontFamily: 'DM Sans,sans-serif', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{featuredCourse.description}</p>
                  {/* Instructor + rating */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'rgba(255,255,255,.07)', border: '1px solid rgba(255,255,255,.1)', borderRadius: 99, padding: '0.4rem 0.75rem 0.4rem 0.4rem' }}>
                      <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'linear-gradient(135deg,#7C6EF2,#FE8BB3)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 900, fontSize: '0.7rem' }}>{(featuredCourse.instructor || 'A').charAt(0)}</div>
                      <div>
                        <div style={{ fontSize: '0.58rem', color: 'rgba(255,255,255,.35)', textTransform: 'uppercase', letterSpacing: 1, fontWeight: 700 }}>Instructor</div>
                        <div style={{ fontSize: '0.78rem', fontWeight: 800, color: 'white' }}>{featuredCourse.instructor}</div>
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 5, background: 'rgba(244,197,66,.1)', border: '1px solid rgba(244,197,66,.3)', borderRadius: 99, padding: '0.35rem 0.75rem' }}>
                      <span style={{ color: '#F4C542', fontSize: '0.8rem' }}>★</span>
                      <span style={{ fontSize: '0.78rem', fontWeight: 800, color: 'white' }}>{featuredCourse.rating}</span>
                      <span style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,.35)' }}>({(featuredCourse.enrolledCount || 0).toLocaleString()})</span>
                    </div>
                  </div>
                </div>

                {/* Video preview thumbnail */}
                <div style={{ flexShrink: 0, width: 160, borderRadius: 14, overflow: 'hidden', border: '1px solid rgba(124,110,242,.4)', boxShadow: '0 8px 30px rgba(0,0,0,.6)', position: 'relative', aspectRatio: '16/9' }}>
                  <img src={featuredCourse.thumbnail} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,.45)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'rgba(124,110,242,.9)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.1rem', boxShadow: '0 4px 20px rgba(124,110,242,.7)', cursor: 'pointer' }}>▶</div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* RIGHT SIDEBAR: AI Recommendation card */}
          <div style={{
            background: 'rgba(12,12,36,.85)', backdropFilter: 'blur(30px)',
            border: '1px solid rgba(124,110,242,.35)', borderRadius: 22,
            padding: '1.5rem', display: 'flex', flexDirection: 'column', alignItems: 'center',
            gap: '0.85rem', textAlign: 'center', position: 'relative', overflow: 'hidden'
          }}>
            <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(135deg,rgba(124,110,242,.12),rgba(0,226,222,.06))', pointerEvents: 'none' }} />
            <div style={{ position: 'relative', zIndex: 2, width: '100%' }}>
              <div style={{ fontSize: '0.65rem', fontWeight: 900, textTransform: 'uppercase', letterSpacing: 2, color: '#B5B0FF', marginBottom: '0.5rem' }}>🤖 AI POWERED</div>

              {/* Robot avatar */}
              <div className="robot-float" style={{ fontSize: '4rem', marginBottom: '0.25rem', lineHeight: 1 }}>🤖</div>

              <div style={{ fontSize: '1rem', fontWeight: 900, color: 'white', lineHeight: 1.3, marginBottom: '0.5rem' }}>Recommended for You</div>
              <p style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,.45)', fontFamily: 'DM Sans,sans-serif', marginBottom: '0.85rem', lineHeight: 1.55 }}>Based on your interests and progress</p>

              {/* Tags row */}
              <div style={{ display: 'flex', gap: 5, justifyContent: 'center', flexWrap: 'wrap', marginBottom: '1rem' }}>
                {['AI', 'FL STUDIO', 'MUSIC THEORY'].map(t => (
                  <span key={t} style={{ fontSize: '0.58rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: 0.8, background: 'rgba(0,226,222,.1)', color: '#00E2DE', border: '1px solid rgba(0,226,222,.3)', padding: '0.15rem 0.55rem', borderRadius: 99 }}>{t}</span>
                ))}
              </div>

              {/* Mini in-progress list */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '1rem', textAlign: 'left' }}>
                {(sideListCourses.length ? sideListCourses : allCourses.slice(0, 2)).map(c => <SideCard key={c._id} course={c} />)}
              </div>

              {/* CTA */}
              <Link to="/courses" style={{
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                width: '100%', padding: '0.75rem', borderRadius: 12,
                background: 'linear-gradient(135deg,#7C6EF2,#00E2DE)',
                color: 'white', fontWeight: 900, fontSize: '0.85rem', textDecoration: 'none',
                boxShadow: '0 6px 24px rgba(124,110,242,.55)', letterSpacing: '0.01em'
              }}>
                ‹‹ Continue Learning »›
              </Link>
            </div>
          </div>
        </div>

        {/* ─── ROW 2: EXPLORE LEARNING PATHS ─── */}
        <div style={{ marginBottom: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h2 style={{ fontSize: '1.15rem', fontWeight: 900, color: 'white', letterSpacing: '-0.01em' }}>Explore Learning Paths</h2>
            <Link to="/courses" style={{ fontSize: '0.78rem', fontWeight: 700, color: '#B5B0FF', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 4, border: '1px solid rgba(124,110,242,.3)', padding: '0.35rem 0.85rem', borderRadius: 99, background: 'rgba(124,110,242,.08)', transition: 'all .25s ease' }}>View All ›</Link>
          </div>
          <div className="hbar" style={{ display: 'flex', gap: '1rem', overflowX: 'auto', paddingBottom: '0.5rem', scrollbarWidth: 'thin' }}>
            {loading
              ? Array.from({ length: 5 }).map((_, i) => <div key={i} style={{ minWidth: 190, height: 210, borderRadius: 16, background: 'rgba(255,255,255,.04)', flexShrink: 0, animation: 'shimmer 1.5s infinite', backgroundSize: '200% 100%', backgroundImage: 'linear-gradient(90deg,rgba(255,255,255,.03) 25%,rgba(124,110,242,.08) 50%,rgba(255,255,255,.03) 75%)' }} />)
              : pathCourses.map(c => <PathCard key={c._id} course={c} />)
            }
          </div>
        </div>

        {/* ─── ROW 3: ALL COURSES GRID ─── */}
        <div>
          {/* Header row */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.75rem' }}>
            <h2 style={{ fontSize: '1.15rem', fontWeight: 900, color: 'white', letterSpacing: '-0.01em' }}>All Courses</h2>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
              {FILTER_TABS.map(tab => (
                <button key={tab} onClick={() => setActiveTab(tab)} className={`tab-btn${activeTab === tab ? ' active' : ''}`}>{tab}</button>
              ))}
              <Link to="/courses" style={{ fontSize: '0.78rem', fontWeight: 700, color: '#B5B0FF', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 4, border: '1px solid rgba(124,110,242,.3)', padding: '0.35rem 0.85rem', borderRadius: 99, background: 'rgba(124,110,242,.08)', whiteSpace: 'nowrap' }}>View All ›</Link>
            </div>
          </div>

          {/* Results */}
          <p style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,.3)', fontWeight: 700, marginBottom: '1.25rem', letterSpacing: '0.5px' }}>
            {loading ? 'Loading…' : `Showing ${filtered.length} course${filtered.length !== 1 ? 's' : ''}`}
          </p>

          {loading ? (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(280px,1fr))', gap: '1.25rem' }}>
              {Array.from({ length: 6 }).map((_, i) => <div key={i} style={{ height: 380, borderRadius: 18, background: 'rgba(255,255,255,.03)', backgroundImage: 'linear-gradient(90deg,rgba(255,255,255,.02) 25%,rgba(124,110,242,.06) 50%,rgba(255,255,255,.02) 75%)', backgroundSize: '200% 100%', animation: 'shimmer 1.5s infinite' }} />)}
            </div>
          ) : filtered.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '4rem', border: '1px dashed rgba(255,255,255,.1)', borderRadius: 20, color: 'rgba(255,255,255,.3)' }}>
              <div style={{ fontSize: '3rem', marginBottom: '1rem', filter: 'grayscale(1) opacity(.4)' }}>🔍</div>
              <div style={{ fontWeight: 800, fontSize: '1.1rem', marginBottom: '0.5rem', color: 'rgba(255,255,255,.5)' }}>No courses found</div>
              <button onClick={() => { setSearch(''); setActiveTab('All') }} style={{ background: 'linear-gradient(135deg,#7C6EF2,#00E2DE)', color: 'white', border: 'none', borderRadius: 99, padding: '0.6rem 1.5rem', fontWeight: 800, fontSize: '0.82rem', cursor: 'pointer', marginTop: '1rem', fontFamily: "'Space Grotesk',sans-serif" }}>Reset Filters</button>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(280px,1fr))', gap: '1.25rem' }}>
              {filtered.map((c, i) => (
                <div key={c._id} style={{ animation: `fadeInUp .6s ${(i % 6) * 0.07}s both` }}>
                  <CourseGridCard course={c} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ═══ BOTTOM STICKY STRIP ═══ */}
      {inProgress.length > 0 && (
        <div style={{
          position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 900,
          background: 'rgba(6,6,22,.96)', backdropFilter: 'blur(32px)',
          borderTop: '1px solid rgba(124,110,242,.25)',
          padding: '0.6rem 1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem', overflowX: 'auto'
        }}>
          <div style={{ flexShrink: 0, fontSize: '0.65rem', fontWeight: 900, textTransform: 'uppercase', letterSpacing: 2, color: '#7C6EF2', whiteSpace: 'nowrap' }}>
            <span className="dot-animate" style={{ display: 'inline-block', width: 6, height: 6, borderRadius: '50%', background: '#00E2DE', marginRight: 6 }} />
            Continue
          </div>
          {inProgress.map(c => {
            const pct = PROGRESS[c._id] || 0
            return (
              <Link key={c._id} to={`/course-video?id=${c._id}`} className="bottom-strip-card" style={{
                flexShrink: 0, display: 'flex', alignItems: 'center', gap: '0.65rem',
                background: 'rgba(255,255,255,.04)', border: '1px solid rgba(255,255,255,.08)',
                borderRadius: 12, padding: '0.5rem 0.85rem 0.5rem 0.5rem',
                textDecoration: 'none', transition: 'all .25s ease', minWidth: 220
              }}>
                <div style={{ width: 38, height: 32, borderRadius: 8, overflow: 'hidden', flexShrink: 0 }}>
                  <img src={c.thumbnail} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: '0.72rem', fontWeight: 800, color: 'white', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', marginBottom: 3 }}>{c.title}</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <div style={{ flex: 1, height: 3, background: 'rgba(255,255,255,.08)', borderRadius: 99, overflow: 'hidden' }}>
                      <div style={{ width: `${pct}%`, height: '100%', background: 'linear-gradient(90deg,#7C6EF2,#00E2DE)', borderRadius: 99 }} />
                    </div>
                    <span style={{ fontSize: '0.6rem', color: '#7C6EF2', fontWeight: 800, flexShrink: 0 }}>{pct}%</span>
                  </div>
                </div>
              </Link>
            )
          })}
          <div style={{ flexShrink: 0, marginLeft: 'auto' }}>
            <Link to="/courses" style={{ fontSize: '0.72rem', fontWeight: 700, color: '#B5B0FF', textDecoration: 'none', border: '1px solid rgba(124,110,242,.3)', padding: '0.35rem 0.85rem', borderRadius: 99, background: 'rgba(124,110,242,.08)', whiteSpace: 'nowrap' }}>View All</Link>
          </div>
        </div>
      )}
      </div>
    </div>
  )
}
