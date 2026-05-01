import { useState, useEffect, useRef, useCallback } from 'react'
import { useSearchParams, Link, useNavigate } from 'react-router-dom'
import Navbar from '../components/layout/Navbar'
import VideoPlayer from '../components/video/VideoPlayer'
import SignAvatarPanel from '../components/video/SignAvatarPanel'
import { useAccessibility } from '../contexts/AccessibilityContext'
import { useToast } from '../contexts/ToastContext'

const DEMO_SUBTITLES = [
  { startTime: 0,  endTime: 4,  text: "Welcome to this inclusive learning lesson." },
  { startTime: 4,  endTime: 9,  text: "Today we will explore some exciting concepts together." },
  { startTime: 9,  endTime: 14, text: "Every student deserves equal access to education." },
  { startTime: 14, endTime: 19, text: "Sign language helps bridge communication barriers." },
  { startTime: 19, endTime: 24, text: "Our AI system translates speech in real time." },
  { startTime: 24, endTime: 30, text: "Let us begin by understanding the main topic." },
  { startTime: 30, endTime: 36, text: "Mathematics is the language of the universe." },
  { startTime: 36, endTime: 42, text: "Numbers help us describe patterns in nature." },
  { startTime: 42, endTime: 48, text: "We will now look at algebraic expressions." },
  { startTime: 48, endTime: 54, text: "An equation shows that two expressions are equal." },
  { startTime: 54, endTime: 60, text: "Practice makes perfect in mathematics learning." },
  { startTime: 60, endTime: 66, text: "Thank you for being part of this lesson today." },
]

export default function CourseVideo() {
  const [searchParams] = useSearchParams()
  const courseId = searchParams.get('id') || 'course001'
  const navigate = useNavigate()
  const { show } = useToast()
  const access = useAccessibility()

  const [course, setCourse] = useState(null)
  const [subtitles, setSubtitles] = useState([])
  const [loading, setLoading] = useState(true)
  const [currentSubtitle, setCurrentSubtitle] = useState(null)
  const [signEnabled, setSignEnabled] = useState(true)
  const [subtitlesEnabled, setSubtitlesEnabled] = useState(true)
  const [audioMode, setAudioMode] = useState(false)
  const [isListening, setIsListening] = useState(false)
  const [waveformActive, setWaveformActive] = useState(false)
  const [currentLessonIdx, setCurrentLessonIdx] = useState(0)
  const [progress, setProgress] = useState(0)

  const synthRef = useRef(window.speechSynthesis)
  const recognitionRef = useRef(null)
  const lastSpokenRef = useRef('')

  // Load course + subtitles
  useEffect(() => {
    Promise.all([
      fetch(`/api/courses/${courseId}`).then(r => r.json()).catch(() => null),
      fetch(`/api/subtitles/${courseId}`).then(r => r.json()).catch(() => null),
    ]).then(([courseData, subData]) => {
      setCourse(courseData)
      setSubtitles(subData?.entries || DEMO_SUBTITLES)
      setLoading(false)
    })
  }, [courseId])

  // Text-to-Speech: read subtitle when audio mode is on
  useEffect(() => {
    if (!audioMode || !currentSubtitle?.text) return
    if (currentSubtitle.text === lastSpokenRef.current) return
    lastSpokenRef.current = currentSubtitle.text
    synthRef.current?.cancel()
    const utt = new SpeechSynthesisUtterance(currentSubtitle.text)
    utt.rate = 0.95; utt.pitch = 1.05
    utt.onstart = () => setWaveformActive(true)
    utt.onend = () => setWaveformActive(false)
    synthRef.current?.speak(utt)
  }, [currentSubtitle, audioMode])

  const toggleAudioMode = () => {
    const next = !audioMode
    setAudioMode(next)
    if (!next) { synthRef.current?.cancel(); setWaveformActive(false) }
    show(`Audio Mode ${next ? 'ON — subtitles will be read aloud' : 'OFF'}`, next ? 'success' : 'info')
  }

  const toggleVoiceCommands = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SR) { show('Voice recognition not supported in this browser', 'warning'); return }
    if (isListening) {
      recognitionRef.current?.stop(); setIsListening(false)
      show('Voice commands stopped', 'info'); return
    }
    const rec = new SR()
    rec.continuous = true; rec.lang = 'en-US'
    rec.onresult = (e) => {
      const cmd = e.results[e.results.length - 1][0].transcript.toLowerCase()
      handleVoiceCommand(cmd)
    }
    rec.onend = () => { if (isListening) rec.start() }
    rec.start(); recognitionRef.current = rec; setIsListening(true)
    speak('Voice commands activated. Say help for available commands.')
    show('Voice Commands ON — say "play", "pause", "next", "help"', 'success')
  }

  const speak = (text) => {
    synthRef.current?.cancel()
    const utt = new SpeechSynthesisUtterance(text)
    synthRef.current?.speak(utt)
  }

  const handleVoiceCommand = (cmd) => {
    show(`🎤 "${cmd}"`, 'info')
    if (cmd.includes('play') || cmd.includes('start')) { document.querySelector('video')?.play(); speak('Playing') }
    else if (cmd.includes('pause') || cmd.includes('stop')) { document.querySelector('video')?.pause(); speak('Paused') }
    else if (cmd.includes('next')) { handleNextLesson(); speak('Next lesson') }
    else if (cmd.includes('previous') || cmd.includes('back')) { handlePrevLesson(); speak('Previous lesson') }
    else if (cmd.includes('subtitle') || cmd.includes('caption')) setSubtitlesEnabled(e => !e)
    else if (cmd.includes('help')) speak('Commands: play, pause, next, previous, subtitle, help')
  }

  const handleNextLesson = () => {
    const lessons = course?.lessons || []
    if (currentLessonIdx < lessons.length - 1) {
      setCurrentLessonIdx(i => i + 1)
      show(`Lesson ${currentLessonIdx + 2}: ${lessons[currentLessonIdx + 1]?.title}`, 'info')
    }
  }

  const handlePrevLesson = () => {
    if (currentLessonIdx > 0) {
      setCurrentLessonIdx(i => i - 1)
    }
  }

  const currentLesson = course?.lessons?.[currentLessonIdx]
  let rawUrl = currentLesson?.videoUrl || course?.videoUrl || 'https://vjs.zencdn.net/v/oceans.mp4'
  let videoUrl = rawUrl.replace('http://', 'https://')
  if (videoUrl.includes('googleapis.com')) {
    videoUrl = 'https://vjs.zencdn.net/v/oceans.mp4'
  }
  const AccessBtn = ({ active, activeClass, onClick, icon, children }) => (
    <button className={`access-mode-btn${active ? ` active ${activeClass || ''}` : ''}`} onClick={onClick}>
      {icon} {children}
    </button>
  )

  if (loading) return (
    <>
      <Navbar />
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}>
        <div style={{ textAlign: 'center' }}>
          <div className="loading-spinner" style={{ margin: '0 auto 1rem' }}></div>
          <p style={{ color: 'var(--text-muted)' }}>Loading course...</p>
        </div>
      </div>
    </>
  )

  return (
    <>
      {/* Compact Navbar */}
      <nav className="navbar" style={{ padding: '0.6rem 0' }}>
        <div style={{ maxWidth: 1400, margin: '0 auto', padding: '0 1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <Link to="/courses" className="btn-outline" style={{ padding: '0.4rem 0.9rem', fontSize: '0.85rem' }}>
              <i className="bi bi-arrow-left"></i> Courses
            </Link>
            <Link to="/" className="navbar-brand" style={{ fontSize: '1.2rem' }}>🧠 InclusiveLearn</Link>
          </div>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{course?.title || 'Course'}</span>
        </div>
      </nav>

      <div style={{ background: 'var(--bg-primary)', minHeight: 'calc(100vh - 60px)', padding: '1.25rem' }}>
        <div style={{ maxWidth: 1400, margin: '0 auto' }}>
          {/* Accessibility Bar */}
          <div className="accessibility-bar" style={{ marginBottom: '1rem' }}>
            <AccessBtn active={subtitlesEnabled} onClick={() => { setSubtitlesEnabled(e => !e); show(`Subtitles ${!subtitlesEnabled ? 'ON' : 'OFF'}`, 'info') }} icon="📝">Subtitles</AccessBtn>
            <AccessBtn active={access.deafMode} activeClass="deaf-active" onClick={() => access.toggle('deafMode')} icon="🤟">Deaf Mode</AccessBtn>
            <AccessBtn active={audioMode} activeClass="blind-active" onClick={toggleAudioMode} icon={
              <div className={`audio-waveform${waveformActive ? ' playing' : ''}`} style={{ marginRight: 4 }}>
                {[40, 70, 100, 60, 40].map((h, i) => <div key={i} className="wave-bar" style={{ height: `${h}%` }}></div>)}
              </div>
            }>Audio Mode</AccessBtn>
            <AccessBtn active={isListening} onClick={toggleVoiceCommands} icon={<i className={`bi bi-mic${isListening ? '-fill' : ''}`}></i>}>
              {isListening ? 'Listening...' : 'Voice Cmds'}
            </AccessBtn>
            <button className="access-mode-btn" onClick={() => { speak(course?.description || 'No content available'); show('Reading content...', 'info') }} style={{ marginLeft: 'auto' }}>
              <i className="bi bi-volume-up"></i> Read Content
            </button>
            <button className="access-mode-btn" onClick={() => access.toggle('highContrast')}>◑ Contrast</button>
            <button className="access-mode-btn" onClick={() => access.toggle('largeFont')}>Aᴬ Font</button>
          </div>

          {/* Main Grid: Video + Avatar */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: '1rem', marginBottom: '1rem' }}>
            <div>
              <VideoPlayer
                videoUrl={videoUrl}
                subtitles={subtitles}
                onSubtitleChange={setCurrentSubtitle}
                subtitlesEnabled={subtitlesEnabled}
              />

              {/* Lesson Info */}
              <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '1.5rem', marginTop: '1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                  <div>
                    <h1 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: 4 }}>{currentLesson?.title || course?.title}</h1>
                    <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                      <span>⭐ {course?.rating || 4.8}</span>
                      <span>⏱ {course?.duration}</span>
                      <span>👨‍🏫 {course?.instructor}</span>
                    </div>
                  </div>
                  <span className={`course-badge badge-${(course?.level || 'Beginner').toLowerCase()}`}>{course?.level}</span>
                </div>
                <p style={{ fontSize: '0.95rem', color: 'var(--text-secondary)', lineHeight: 1.7, marginBottom: '1rem' }}>
                  {currentLesson?.description || course?.description}
                </p>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '1rem', borderTop: '1px solid var(--border)' }}>
                  <button className="btn-outline" style={{ padding: '0.55rem 1.1rem', fontSize: '0.9rem' }} onClick={handlePrevLesson} disabled={currentLessonIdx === 0}>
                    <i className="bi bi-arrow-left"></i> Previous
                  </button>
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                    Lesson {currentLessonIdx + 1} of {course?.lessons?.length || 1}
                  </span>
                  {currentLessonIdx >= (course?.lessons?.length || 1) - 1 ? (
                    <button className="btn-primary" style={{ padding: '0.55rem 1.1rem', fontSize: '0.9rem', background: 'var(--accent)', border: 'none' }} onClick={() => navigate(`/exam/${courseId}`)}>
                      <i className="bi bi-journal-check"></i> Take Exam
                    </button>
                  ) : (
                    <button className="btn-primary" style={{ padding: '0.55rem 1.1rem', fontSize: '0.9rem' }} onClick={handleNextLesson}>
                      Next <i className="bi bi-arrow-right"></i>
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Right Column: Sign Avatar + Lessons */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <SignAvatarPanel currentSubtitle={currentSubtitle} enabled={signEnabled} onToggle={() => setSignEnabled(e => !e)} />

              {/* Lessons List */}
              <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '1rem' }}>
                <h6 style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: '0.75rem' }}>📋 Course Lessons</h6>
                <div style={{ maxHeight: 220, overflowY: 'auto' }}>
                  {(course?.lessons || []).map((l, i) => (
                    <div key={i} onClick={() => setCurrentLessonIdx(i)} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.55rem 0.5rem', borderRadius: 'var(--radius-sm)', cursor: 'pointer', background: i === currentLessonIdx ? 'rgba(108,99,255,0.1)' : 'transparent', borderBottom: '1px solid var(--border)', transition: 'var(--transition)' }}>
                      <div style={{ width: 28, height: 28, borderRadius: '50%', background: i === currentLessonIdx ? 'var(--gradient-primary)' : 'var(--bg-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', fontWeight: 700, color: i === currentLessonIdx ? 'white' : 'var(--text-muted)', flexShrink: 0 }}>{i + 1}</div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: '0.82rem', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{l.title}</div>
                        <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{l.duration}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Row: Progress + Status + Shortcuts */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(260px,1fr))', gap: '1rem' }}>
            <div className="glass-card" style={{ padding: '1rem' }}>
              <h6 style={{ fontSize: '0.85rem', fontWeight: 700, marginBottom: '0.75rem' }}>📊 Progress</h6>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: 4 }}>
                <span>Completion</span><span style={{ color: 'var(--primary)', fontWeight: 600 }}>{progress}%</span>
              </div>
              <div className="progress-bar-main"><div className="progress-fill" style={{ width: `${progress}%` }}></div></div>
            </div>
            <div className="glass-card" style={{ padding: '1rem' }}>
              <h6 style={{ fontSize: '0.85rem', fontWeight: 700, marginBottom: '0.75rem' }}>♿ Active Features</h6>
              {[['🤟 Sign Language', signEnabled], ['📝 Subtitles', subtitlesEnabled], ['🔊 Audio Narration', audioMode], ['🎤 Voice Commands', isListening]].map(([label, on]) => (
                <div key={label} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>{label}</span>
                  <span style={{ fontSize: '0.7rem', padding: '0.1rem 0.5rem', borderRadius: 50, background: on ? 'rgba(0,212,170,0.15)' : 'rgba(108,99,255,0.1)', color: on ? 'var(--secondary)' : 'var(--primary)', fontWeight: 600 }}>{on ? 'ON' : 'OFF'}</span>
                </div>
              ))}
            </div>
            <div className="glass-card" style={{ padding: '1rem' }}>
              <h6 style={{ fontSize: '0.85rem', fontWeight: 700, marginBottom: '0.75rem' }}>⌨️ Keyboard Shortcuts</h6>
              {[['Play / Pause', 'Space'], ['Seek ±10s', '← →'], ['Volume', '↑ ↓'], ['Mute', 'M'], ['Fullscreen', 'F']].map(([action, key]) => (
                <div key={action} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>{action}</span>
                  <kbd style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: 4, padding: '1px 6px', fontSize: '0.73rem', color: 'var(--text-primary)' }}>{key}</kbd>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
