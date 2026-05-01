import { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { useToast } from '../contexts/ToastContext'

function getIconForType(type) {
  switch(type) {
    case 'video': return 'bi-play-circle-fill'
    case 'quiz': return 'bi-patch-question-fill'
    case 'review': return 'bi-journal-check'
    case 'practice': return 'bi-keyboard-fill'
    case 'break': return 'bi-cup-hot-fill'
    default: return 'bi-check-circle-fill'
  }
}

export default function StudyPlanner() {
  const { apiRequest } = useAuth()
  const { show } = useToast()
  
  const [plan, setPlan] = useState(null)
  const [loading, setLoading] = useState(true)
  const [generating, setGenerating] = useState(false)
  const [hours, setHours] = useState(2)

  useEffect(() => {
    fetchPlan()
  }, [])

  const fetchPlan = async () => {
    try {
      const data = await apiRequest('GET', '/study-plan')
      setPlan(data)
    } catch (err) {
      if (err.message !== 'No study plan found for today') show('Failed to fetch study plan', 'error')
      setPlan(null)
    } finally {
      setLoading(false)
    }
  }

  const generatePlan = async () => {
    setGenerating(true)
    try {
      const data = await apiRequest('POST', '/study-plan/generate', { availableHours: hours })
      setPlan(data)
      show('✅ Dynamic Study Plan Generated!', 'success')
      
      const utterance = new SpeechSynthesisUtterance("Your new personalized study plan is ready.")
      window.speechSynthesis.speak(utterance)
    } catch (err) {
      show('Failed to generate plan', 'error')
    } finally {
      setGenerating(false)
    }
  }

  const toggleTask = async (taskId, currentStatus) => {
    try {
      // Optimistic update
      setPlan(p => ({
        ...p,
        tasks: p.tasks.map(t => t._id === taskId ? { ...t, isCompleted: !currentStatus } : t)
      }))

      await apiRequest('PUT', `/study-plan/${plan._id}/task/${taskId}`, { isCompleted: !currentStatus })
    } catch (err) {
      show('Failed to update task', 'error')
      fetchPlan() // Revert on failure
    }
  }

  if (loading) {
    return <div style={{ display: 'flex', justifyContent: 'center', padding: '5rem' }}><div className="loading-spinner"></div></div>
  }

  const completedCount = plan?.tasks.filter(t => t.isCompleted).length || 0
  const progressPercent = plan?.tasks.length ? Math.round((completedCount / plan.tasks.length) * 100) : 0

  return (
    <div style={{ maxWidth: 900, margin: '0 auto', padding: '3rem 1.5rem', minHeight: '80vh' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '2.5rem', fontWeight: 800, marginBottom: '0.5rem', background: 'var(--gradient-primary)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
            AI Study Planner
          </h1>
          <p style={{ color: 'var(--text-secondary)' }}>Personalized daily schedules based on your recent exam performance.</p>
        </div>
        
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', padding: '1rem', borderRadius: 'var(--radius-lg)', display: 'flex', gap: '1rem', alignItems: 'flex-end' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: 4 }}>Available Time</label>
            <select value={hours} onChange={e => setHours(Number(e.target.value))} style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)', color: 'white', padding: '0.4rem', borderRadius: 'var(--radius-md)', outline: 'none' }}>
              <option value={1} style={{ background: '#0a0a14', color: 'white' }}>1 Hour</option>
              <option value={2} style={{ background: '#0a0a14', color: 'white' }}>2 Hours</option>
              <option value={3} style={{ background: '#0a0a14', color: 'white' }}>3 Hours</option>
              <option value={4} style={{ background: '#0a0a14', color: 'white' }}>4 Hours</option>
            </select>
          </div>
          <button className="btn-primary" onClick={generatePlan} disabled={generating}>
            {generating ? 'Iterating...' : 'Generate New Plan'}
          </button>
        </div>
      </div>

      {!plan ? (
        <div className="glass-card" style={{ padding: '4rem', textAlign: 'center' }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📅</div>
          <h3 style={{ marginBottom: '0.5rem' }}>No Plan Generated Today</h3>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem', maxWidth: 400, margin: '0 auto 1.5rem' }}>Set your available study time above and let the AI build a plan tailored strictly to your weak areas.</p>
          <button className="btn-primary" onClick={generatePlan} disabled={generating}>
             {generating ? 'Processing AI Models...' : 'Create My AI Plan'}
          </button>
        </div>
      ) : (
        <div>
          {/* Progress Overview */}
          <div className="glass-card" style={{ padding: '1.5rem', marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '2rem' }}>
            <div style={{ minWidth: 100, textAlign: 'center' }}>
              <div style={{ fontSize: '2rem', fontWeight: 900, color: 'var(--primary)' }}>{progressPercent}%</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 1 }}>Completed</div>
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: '0.9rem', fontWeight: 600 }}>
                <span>Today's Progress</span>
                <span>{completedCount} / {plan.tasks.length} Tasks</span>
              </div>
              <div style={{ height: 10, background: 'var(--bg-secondary)', borderRadius: 5, overflow: 'hidden' }}>
                <div style={{ height: '100%', width: `${progressPercent}%`, background: 'var(--gradient-primary)', transition: 'width 0.5s ease-out' }}></div>
              </div>
            </div>
          </div>

          {/* Timeline View */}
          <div className="timeline-container" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {plan.tasks.map((task, idx) => (
              <div key={task._id} className="glass-card" style={{ 
                padding: '1.25rem', 
                display: 'flex', 
                alignItems: 'center', 
                gap: '1.5rem',
                opacity: task.isCompleted ? 0.6 : 1,
                borderLeft: `4px solid ${task.type === 'break' ? 'var(--accent-orange)' : 'var(--primary)'}`
              }}>
                {/* Time Block */}
                <div style={{ width: 80, flexShrink: 0, textAlign: 'right', fontWeight: 700, color: 'var(--text-secondary)' }}>
                  <div style={{ fontSize: '1.1rem', color: 'var(--text-primary)' }}>{task.startTime}</div>
                  <div style={{ fontSize: '0.8rem' }}>{task.endTime}</div>
                </div>

                {/* Icon */}
                <div style={{ width: 40, height: 40, borderRadius: '50%', background: task.type === 'break' ? 'rgba(255,159,67,0.15)' : 'rgba(108,99,255,0.15)', color: task.type === 'break' ? 'var(--accent-orange)' : 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem' }}>
                  <i className={`bi ${getIconForType(task.type)}`}></i>
                </div>

                {/* Content */}
                <div style={{ flex: 1 }}>
                  <h4 style={{ margin: '0 0 0.25rem', fontSize: '1.1rem', textDecoration: task.isCompleted ? 'line-through' : 'none' }}>{task.title}</h4>
                  <div style={{ display: 'flex', gap: '1rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                    {task.topic && <span><i className="bi bi-tag-fill"></i> {task.topic}</span>}
                    <span><i className="bi bi-clock"></i> {task.durationMins} mins</span>
                  </div>
                </div>

                {/* Checkbox */}
                <button 
                  onClick={() => toggleTask(task._id, task.isCompleted)}
                  style={{ width: 36, height: 36, borderRadius: '50%', border: `2px solid ${task.isCompleted ? 'var(--secondary)' : 'var(--border)'}`, background: task.isCompleted ? 'var(--secondary)' : 'transparent', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', transition: 'all 0.2s' }}
                >
                  {task.isCompleted && <i className="bi bi-check-lg" style={{ fontSize: '1.2rem' }}></i>}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
