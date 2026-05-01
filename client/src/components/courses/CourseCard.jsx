import { useState } from 'react'
import { Link } from 'react-router-dom'

const LEVEL_COLORS = {
  Beginner:     { bg: '#00C2CB22', text: '#00C2CB', solid: '#00C2CB' },
  Intermediate: { bg: '#FF7A3522', text: '#FF7A35', solid: '#FF7A35' },
  Advanced:     { bg: '#FF4D6D22', text: '#FF4D6D', solid: '#FF4D6D' },
}

export default function CourseCard({ course, progress = 0 }) {
  const [hovered, setHovered] = useState(false)
  const rating = course.rating || 4.5
  const level = course.level || 'Beginner'
  const lc = LEVEL_COLORS[level] || LEVEL_COLORS.Beginner

  return (
    <div
      className="il-card"
      style={{
        height: '100%', display: 'flex', flexDirection: 'column',
        borderRadius: '24px', overflow: 'hidden',
        background: 'var(--bg-glass)', backdropFilter: 'blur(30px)',
        border: '1px solid var(--border-glow)',
        transition: 'all 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
        transform: hovered ? 'translateY(-12px) scale(1.02)' : 'none',
        boxShadow: hovered ? '0 30px 60px rgba(91,79,233,0.3)' : 'var(--shadow-card)',
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* ── IMAGE SECTION (Padded App-Store Style) ── */}
      <div style={{ padding: '0.9rem 0.9rem 0', position: 'relative' }}>
        <div style={{ position: 'relative', borderRadius: '18px', overflow: 'hidden', aspectRatio: '16/10', background: '#0A0A0A' }}>
          <img
            src={course.thumbnail || 'https://images.unsplash.com/photo-1509228468518-180dd4864904?w=600&h=380&fit=crop'}
            alt={course.title}
            style={{
              width: '100%', height: '100%', objectFit: 'cover',
              transition: 'transform 0.8s cubic-bezier(0.4, 0, 0.2, 1)',
              transform: hovered ? 'scale(1.12)' : 'scale(1)',
              opacity: hovered ? 0.9 : 1
            }}
          />
          {/* Subtle dark gradient for legibility */}
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(0,0,0,0) 40%, rgba(0,0,0,0.8) 100%)' }} />

          {/* Level Badge - Top Left */}
          <div style={{
            position: 'absolute', top: 12, left: 12,
            background: 'var(--bg-primary)', color: lc.solid,
            padding: '0.35rem 0.85rem', borderRadius: '100px',
            fontSize: '0.68rem', fontWeight: 900, textTransform: 'uppercase',
            letterSpacing: '1px', boxShadow: '0 8px 24px rgba(0,0,0,0.4)',
            border: `1px solid ${lc.bg}`
          }}>
            {level}
          </div>

          {/* Accessibility Icons - Top Right */}
          <div style={{ position: 'absolute', top: 12, right: 12, display: 'flex', gap: 6 }}>
            {['🤟', '📝', '🔊'].map(icon => (
              <div key={icon} style={{
                width: 30, height: 30, borderRadius: '50%',
                background: 'rgba(0,0,0,0.45)', backdropFilter: 'blur(12px)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '0.75rem', border: '1px solid rgba(255,255,255,0.15)',
                boxShadow: '0 4px 12px rgba(0,0,0,0.2)'
              }}>{icon}</div>
            ))}
          </div>

          {/* Duration - Bottom Right */}
          <div style={{
            position: 'absolute', bottom: 12, right: 12,
            background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(8px)',
            padding: '0.3rem 0.75rem', borderRadius: '100px',
            fontSize: '0.72rem', color: 'white', fontWeight: 600,
            border: '1px solid rgba(255,255,255,0.15)'
          }}>
            <i className="bi bi-clock"></i> {course.duration || '4h 15m'}
          </div>
        </div>
      </div>

      {/* ── CARD CONTENT ── */}
      <div style={{ padding: '1.25rem 1.4rem', flex: 1, display: 'flex', flexDirection: 'column' }}>
        
        {/* Top Meta: Category & Rating */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem' }}>
          <span style={{ fontSize: '0.72rem', fontWeight: 900, color: 'var(--primary)', textTransform: 'uppercase', letterSpacing: '1.5px', fontFamily: 'var(--font-secondary)' }}>
            {course.category}
          </span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'var(--bg-secondary)', padding: '0.25rem 0.75rem', borderRadius: '100px', border: '1px solid var(--border)' }}>
            <span style={{ color: '#F4C542', fontSize: '0.8rem' }}>★</span>
            <span style={{ fontSize: '0.8rem', fontWeight: 800, color: 'var(--text-primary)' }}>{rating}</span>
            <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 600 }}>({(course.enrolledCount || 0)})</span>
          </div>
        </div>

        {/* Title */}
        <h3 style={{ fontSize: '1.25rem', fontWeight: 900, color: 'var(--text-primary)', lineHeight: 1.3, marginBottom: '0.5rem', letterSpacing: '-0.02em' }}>
          {course.title}
        </h3>

        {/* Description */}
        <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.6, margin: '0 0 1.25rem', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', fontFamily: 'var(--font-secondary)' }}>
          {course.description}
        </p>

        {/* Instructor */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', marginTop: 'auto', marginBottom: '1.5rem', background: 'var(--bg-secondary)', padding: '0.65rem 0.85rem', borderRadius: '16px', border: '1px solid var(--border)' }}>
          <div style={{ width: 38, height: 38, borderRadius: '50%', background: 'var(--gradient-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 800, fontSize: '0.9rem', boxShadow: '0 4px 12px rgba(91,79,233,0.3)' }}>
            {(course.instructor || 'AI').charAt(0).toUpperCase()}
          </div>
          <div>
            <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: 3, fontWeight: 700 }}>Instructor</div>
            <div style={{ fontSize: '0.9rem', fontWeight: 800, color: 'var(--text-primary)' }}>{course.instructor || 'AI Tutor'}</div>
          </div>
        </div>

        {/* Progress bar */}
        {progress > 0 && (
          <div style={{ marginBottom: '1.5rem', padding: '0 0.25rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', marginBottom: 6, fontWeight: 700 }}>
              <span style={{ color: 'var(--text-secondary)', letterSpacing: '0.5px', textTransform: 'uppercase', fontSize: '0.65rem' }}>Progress</span>
              <span style={{ color: 'var(--primary)' }}>{progress}%</span>
            </div>
            <div style={{ height: 6, background: 'var(--bg-secondary)', borderRadius: 10, overflow: 'hidden', border: '1px solid var(--border)' }}>
              <div style={{ height: '100%', width: `${progress}%`, background: 'var(--gradient-primary)', borderRadius: 10, transition: 'width 1s ease' }} />
            </div>
          </div>
        )}

        {/* Premium CTA Button */}
        <Link
          to={`/course-video?id=${course._id}`}
          style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
            width: '100%', padding: '0.9rem', borderRadius: '16px',
            background: hovered ? 'var(--primary)' : 'var(--bg-primary)',
            color: hovered ? 'white' : 'var(--text-primary)',
            border: `1.5px solid ${hovered ? 'var(--primary-light)' : 'var(--border)'}`,
            fontWeight: 800, fontSize: '0.95rem', textDecoration: 'none',
            transition: 'all 0.35s cubic-bezier(0.4, 0, 0.2, 1)',
            boxShadow: hovered ? '0 12px 24px rgba(91,79,233,0.35)' : 'none',
            letterSpacing: '0.01em'
          }}
        >
          {hovered ? (
            <><i className="bi bi-play-fill" style={{ fontSize: '1.2rem' }}></i> Start Learning</>
          ) : (
            'View Course Details'
          )}
        </Link>
      </div>
    </div>
  )
}
