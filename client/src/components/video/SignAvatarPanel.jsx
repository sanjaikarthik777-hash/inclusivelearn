import { useRef, useState, useEffect, useCallback } from 'react'

const GESTURE_MAP = {
  welcome:   { left: '🤲', right: '🤲', pose: 'open' },
  hello:     { left: '✋', right: '✋', pose: 'wave' },
  learn:     { left: '📖', right: '🤔', pose: 'think' },
  education: { left: '🏫', right: '✏️', pose: 'write' },
  math:      { left: '🔢', right: '✍️', pose: 'count' },
  science:   { left: '🔬', right: '💡', pose: 'discover' },
  language:  { left: '🗣️', right: '👄', pose: 'speak' },
  number:    { left: '🔢', right: '☝️', pose: 'point' },
  understand:{ left: '🤔', right: '💭', pose: 'think' },
  practice:  { left: '🔄', right: '✏️', pose: 'write' },
  thank:     { left: '🙏', right: '🙏', pose: 'gratitude' },
  begin:     { left: '▶️', right: '👉', pose: 'point' },
  concept:   { left: '💡', right: '🤔', pose: 'think' },
  equal:     { left: '⚖️', right: '⚖️', pose: 'balance' },
  student:   { left: '🎓', right: '📚', pose: 'study' },
  algebra:   { left: '✖️', right: '📊', pose: 'calculate' },
  equation:  { left: '➕', right: '➖', pose: 'balance' },
  explore:   { left: '🔍', right: '🗺️', pose: 'search' },
  universe:  { left: '🌌', right: '⭐', pose: 'wonder' },
  default:   { left: '👋', right: '✋', pose: 'neutral' },
}

export default function SignAvatarPanel({ currentSubtitle, enabled, onToggle }) {
  const [leftHand, setLeftHand] = useState('🤲')
  const [rightHand, setRightHand] = useState('🤲')
  const [handY, setHandY] = useState(0)
  const [ringActive, setRingActive] = useState(false)
  const [gestures, setGestures] = useState([])
  const [status, setStatus] = useState('Ready')

  const [activeGestureIdx, setActiveGestureIdx] = useState(-1)

  useEffect(() => {
    if (!enabled || !currentSubtitle?.text) return
    const gesturesList = currentSubtitle.signData?.gestures || []
    
    // Provide a fallback if API data is missing
    const fallbackGestures = currentSubtitle.text.toLowerCase().replace(/[^a-z\s]/g, '').split(' ').filter(w => w.length > 3)
    const finalGestures = gesturesList.length ? gesturesList : fallbackGestures.slice(0, 3)
    
    setGestures(finalGestures)
    runSignSequence(finalGestures)
  }, [currentSubtitle, enabled])

  const runSignSequence = async (words) => {
    setRingActive(true)
    setStatus('Signing...')
    
    for (let i = 0; i < words.length; i++) {
      setActiveGestureIdx(i)
      const w = words[i].toLowerCase()
      const matched = GESTURE_MAP[w] ? w : Object.keys(GESTURE_MAP).find(k => w.includes(k)) || 'default'
      const gesture = GESTURE_MAP[matched] || GESTURE_MAP.default
      
      setLeftHand(gesture.left)
      setRightHand(gesture.right)
      setHandY(-15) // Pop up
      
      // Hold the pose
      await new Promise(r => setTimeout(r, 600))
      
      // Bring hands slightly down between signs unless it's the last word
      if (i < words.length - 1) {
        setHandY(-5)
        await new Promise(r => setTimeout(r, 150))
      }
    }
    
    // Stop signing
    setHandY(0)
    setLeftHand('🤲')
    setRightHand('🤲')
    setRingActive(false)
    setStatus('Ready')
    setActiveGestureIdx(-1)
  }

  return (
    <div className="sign-avatar-panel">
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, fontSize: '0.9rem' }}>
          🤟 Sign Language
          <span style={{ background: 'rgba(108,99,255,0.15)', color: 'var(--primary)', border: '1px solid var(--border-glow)', fontSize: '0.7rem', padding: '0.15rem 0.5rem', borderRadius: 50, fontWeight: 600 }}>AI</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: '0.75rem', color: 'var(--secondary)', fontWeight: 600 }}>
          <span className="status-dot" style={{ background: ringActive ? 'var(--primary)' : 'var(--secondary)' }}></span>
          {status}
        </div>
      </div>

      {/* Avatar */}
      <div className="avatar-display" style={{ opacity: enabled ? 1 : 0.4, transition: 'opacity 0.3s' }}>
        <div className={`avatar-ring${ringActive ? ' active' : ''}`}></div>
        <div className="avatar-body">
          <svg viewBox="0 0 100 140" xmlns="http://www.w3.org/2000/svg" style={{ width: 90, height: 120 }}>
            <circle cx="50" cy="22" r="16" fill="#FFD5B8" stroke="#6C63FF" strokeWidth="1.5"/>
            <circle cx="44" cy="20" r="2.5" fill="#4A42FF"/>
            <circle cx="56" cy="20" r="2.5" fill="#4A42FF"/>
            <path d="M44 28 Q50 33 56 28" stroke="#6C63FF" strokeWidth="1.5" fill="none" strokeLinecap="round"/>
            <rect x="46" y="37" width="8" height="8" fill="#FFD5B8"/>
            <path d="M25 55 Q50 42 75 55 L72 95 Q50 100 28 95 Z" fill="#6C63FF"/>
            <path d="M28 58 Q18 70 22 85" stroke="#6C63FF" strokeWidth="7" strokeLinecap="round" fill="none"/>
            <circle cx="22" cy="87" r="5" fill="#FFD5B8"/>
            <path d="M72 58 Q82 70 78 85" stroke="#6C63FF" strokeWidth="7" strokeLinecap="round" fill="none"/>
            <circle cx="78" cy="87" r="5" fill="#FFD5B8"/>
            <path d="M36 95 Q33 115 35 130" stroke="#4A42FF" strokeWidth="8" strokeLinecap="round" fill="none"/>
            <path d="M64 95 Q67 115 65 130" stroke="#4A42FF" strokeWidth="8" strokeLinecap="round" fill="none"/>
            <ellipse cx="35" cy="132" rx="7" ry="4" fill="#2a2a6e"/>
            <ellipse cx="65" cy="132" rx="7" ry="4" fill="#2a2a6e"/>
          </svg>
          <div className="hands-area">
            <span className="hand" style={{ transform: `translateY(${handY}px)`, transition: 'transform 0.4s ease' }}>{leftHand}</span>
            <span className="hand" style={{ transform: `translateY(${handY}px)`, transition: 'transform 0.4s ease' }}>{rightHand}</span>
          </div>
        </div>
      </div>

      {/* Gestures */}
      <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', justifyContent: 'center' }}>
        {gestures.slice(0, 5).map((g, i) => (
          <span key={i} className={`gesture-chip${i === activeGestureIdx ? ' active' : ''}`}>{g}</span>
        ))}
        {!gestures.length && <span className="gesture-chip">neutral</span>}
      </div>

      {/* Caption */}
      <div className="avatar-caption">
        {enabled
          ? (currentSubtitle?.text ? `"${currentSubtitle.text}"` : 'Waiting for video to play...')
          : 'Sign language disabled'}
      </div>

      {/* Toggle */}
      <button className={`sign-toggle-btn${enabled ? '' : ' disabled'}`} onClick={onToggle}>
        🤟 {enabled ? 'Disable' : 'Enable'} Sign Language
      </button>
    </div>
  )
}
