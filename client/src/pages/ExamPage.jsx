import { useState, useEffect, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { useToast } from '../contexts/ToastContext'
import Navbar from '../components/layout/Navbar'
import AccessibilityToolbar from '../components/ui/AccessibilityToolbar'

export default function ExamPage() {
  const { courseId } = useParams()
  const navigate = useNavigate()
  const { apiRequest } = useAuth()
  const { show } = useToast()

  const [exam, setExam] = useState(null)
  const [loading, setLoading] = useState(true)
  const [currentIdx, setCurrentIdx] = useState(0)
  const [answers, setAnswers] = useState({})
  const [timeLeft, setTimeLeft] = useState(0)
  const [submitting, setSubmitting] = useState(false)

  const synthRef = useRef(window.speechSynthesis)

  useEffect(() => {
    apiRequest('GET', `/exams/${courseId}`)
      .then(data => {
        setExam(data)
        setTimeLeft(data.timeLimit * 60)
        setLoading(false)
      })
      .catch((err) => {
        show(err.message || 'Failed to load exam', 'error')
        navigate('/courses')
      })
  }, [courseId])

  useEffect(() => {
    if (!exam || timeLeft <= 0 || submitting) return
    const timer = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) {
          clearInterval(timer)
          handleSubmit()
          return 0
        }
        return t - 1
      })
    }, 1000)
    return () => clearInterval(timer)
  }, [exam, submitting])

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60)
    const s = seconds % 60
    return `${m}:${s.toString().padStart(2, '0')}`
  }

  const speakQuestion = () => {
    if (!exam) return
    synthRef.current?.cancel()
    const q = exam.questions[currentIdx]
    let text = `Question ${currentIdx + 1}. ${q.text}`
    if (q.type === 'mcq') {
      text += '. The options are: ' + q.options.map((o, i) => `Option ${i + 1}, ${o}`).join('. ')
    }
    const utt = new SpeechSynthesisUtterance(text)
    synthRef.current?.speak(utt)
  }

  const handleAnswer = (val) => {
    const qId = exam.questions[currentIdx]._id
    setAnswers(prev => ({ ...prev, [qId]: val }))
  }

  const handleSubmit = async () => {
    setSubmitting(true)
    try {
      const result = await apiRequest('POST', `/exams/${courseId}/submit`, {
        examId: exam._id,
        userAnswers: answers
      })
      navigate(`/exam/result/${courseId}`, { state: { result } })
    } catch (err) {
      show(err.message || 'Failed to submit exam', 'error')
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div className="loading-spinner"></div>
      </div>
    )
  }

  const q = exam.questions[currentIdx]

  return (
    <>
      <Navbar />
      <div style={{ background: 'var(--bg-primary)', minHeight: 'calc(100vh - 60px)', padding: '2rem 1rem' }}>
        <div style={{ maxWidth: 800, margin: '0 auto' }}>
          
          {/* Header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
            <div>
              <h1 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: 4 }}>{exam.title}</h1>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Question {currentIdx + 1} of {exam.questions.length}</span>
            </div>
            <div style={{ background: 'var(--bg-card)', border: `1px solid ${timeLeft < 60 ? 'var(--accent)' : 'var(--border)'}`, color: timeLeft < 60 ? 'var(--accent)' : 'var(--text-primary)', padding: '0.6rem 1.25rem', borderRadius: 50, fontSize: '1.2rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
              <i className="bi bi-stopwatch"></i> {formatTime(timeLeft)}
            </div>
          </div>

          {/* Progress Bar */}
          <div className="progress-bar-main" style={{ marginBottom: '2rem' }}>
            <div className="progress-fill" style={{ width: `${((currentIdx) / exam.questions.length) * 100}%` }}></div>
          </div>

          {/* Question Card */}
          <div className="glass-card" style={{ padding: '2.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
              <h2 style={{ fontSize: '1.3rem', fontWeight: 700, lineHeight: 1.5, margin: 0 }}>
                {q.text}
              </h2>
              <button 
                className="btn-outline" 
                onClick={speakQuestion} 
                style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}
                title="Read aloud"
              >
                <i className="bi bi-volume-up"></i>
              </button>
            </div>

            {/* Answer Options */}
            <div style={{ marginTop: '2rem' }}>
              {q.type === 'mcq' ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {q.options.map((opt, i) => {
                    const isSelected = answers[q._id] === opt
                    return (
                      <label 
                        key={i} 
                        style={{
                          display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem', 
                          border: `2px solid ${isSelected ? 'var(--primary)' : 'var(--border)'}`, 
                          background: isSelected ? 'rgba(108,99,255,0.05)' : 'var(--bg-secondary)', 
                          borderRadius: 'var(--radius-md)', cursor: 'pointer', transition: 'var(--transition)'
                        }}
                      >
                        <input 
                          type="radio" 
                          name={`q-${q._id}`} 
                          value={opt} 
                          checked={isSelected} 
                          onChange={() => handleAnswer(opt)} 
                          style={{ width: 18, height: 18, accentColor: 'var(--primary)' }} 
                        />
                        <span style={{ fontSize: '1rem', fontWeight: isSelected ? 600 : 400 }}>{opt}</span>
                      </label>
                    )
                  })}
                </div>
              ) : (
                <textarea 
                  value={answers[q._id] || ''} 
                  onChange={(e) => handleAnswer(e.target.value)}
                  placeholder="Type your detailed answer here..." 
                  rows={5} 
                  style={{ 
                    width: '100%', background: 'var(--bg-secondary)', border: '1px solid var(--border)', 
                    color: 'var(--text-primary)', borderRadius: 'var(--radius-md)', padding: '1rem', 
                    fontSize: '1rem', outline: 'none', resize: 'vertical', fontFamily: 'var(--font-primary)' 
                  }}
                  onFocus={e => e.target.style.borderColor = 'var(--primary)'}
                  onBlur={e => e.target.style.borderColor = 'var(--border)'}
                />
              )}
            </div>
          </div>

          {/* Navigation */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '2rem' }}>
            <button 
              className="btn-outline" 
              onClick={() => setCurrentIdx(i => i - 1)} 
              disabled={currentIdx === 0 || submitting}
            >
              <i className="bi bi-arrow-left"></i> Previous
            </button>
            
            {currentIdx === exam.questions.length - 1 ? (
              <button 
                className="btn-primary" 
                onClick={handleSubmit} 
                disabled={submitting}
                style={{ padding: '0.75rem 2rem' }}
              >
                {submitting ? <span className="loading-spinner"></span> : 'Submit Exam'}
              </button>
            ) : (
              <button 
                className="btn-primary" 
                onClick={() => setCurrentIdx(i => i + 1)} 
                disabled={submitting}
              >
                Next <i className="bi bi-arrow-right"></i>
              </button>
            )}
          </div>

        </div>
      </div>
      <AccessibilityToolbar />
    </>
  )
}
