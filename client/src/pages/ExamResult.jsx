import { useLocation, Link, useNavigate, useParams } from 'react-router-dom'
import Navbar from '../components/layout/Navbar'
import AccessibilityToolbar from '../components/ui/AccessibilityToolbar'

export default function ExamResult() {
  const location = useLocation()
  const navigate = useNavigate()
  const { courseId } = useParams()
  
  // Extract results from navigation state
  const result = location.state?.result

  if (!result) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-primary)' }}>
        <h2 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>No results found</h2>
        <button className="btn-primary" onClick={() => navigate('/courses')}>Return to Courses</button>
      </div>
    )
  }

  const percentage = Math.round((result.score / result.totalScore) * 100)
  const isPass = percentage >= 60

  return (
    <>
      <Navbar />
      <div style={{ background: 'var(--bg-primary)', minHeight: 'calc(100vh - 60px)', padding: '2rem 1rem' }}>
        <div style={{ maxWidth: 800, margin: '0 auto' }}>
          
          <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
            <div style={{ 
              width: 120, height: 120, borderRadius: '50%', margin: '0 auto 1.5rem', 
              display: 'flex', alignItems: 'center', justifyContent: 'center', 
              background: isPass ? 'rgba(0,212,170,0.1)' : 'rgba(255,107,107,0.1)', 
              border: `4px solid ${isPass ? 'var(--secondary)' : 'var(--accent)'}`,
              boxShadow: isPass ? '0 0 30px rgba(0,212,170,0.2)' : 'none'
            }}>
              <span style={{ fontSize: '2.5rem', fontWeight: 900, color: isPass ? 'var(--secondary)' : 'var(--accent)' }}>
                {percentage}%
              </span>
            </div>
            <h1 style={{ fontSize: '2rem', fontWeight: 900, marginBottom: '0.5rem' }}>
              {isPass ? 'Congratulations! 🎉' : 'Keep Trying! 💪'}
            </h1>
            <p style={{ fontSize: '1.1rem', color: 'var(--text-secondary)' }}>
              You scored <strong style={{ color: 'var(--text-primary)' }}>{result.score}</strong> out of <strong style={{ color: 'var(--text-primary)' }}>{result.totalScore}</strong>
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1.5rem' }}>
            
            {/* AI Feedback Panel */}
            <div className="glass-card" style={{ padding: '2rem', borderLeft: '4px solid var(--primary)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: '1rem' }}>
                <span style={{ fontSize: '1.5rem' }}>🤖</span>
                <h3 style={{ fontSize: '1.2rem', fontWeight: 800, margin: 0 }}>AI Tutor Feedback</h3>
              </div>
              <p style={{ fontSize: '1rem', lineHeight: 1.6, color: 'var(--text-secondary)', margin: 0 }}>
                {result.overallFeedback}
              </p>
              
              {result.recommendedTopics && result.recommendedTopics.length > 0 && (
                <div style={{ marginTop: '1.5rem', paddingTop: '1.5rem', borderTop: '1px solid var(--border)' }}>
                  <h4 style={{ fontSize: '0.9rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '0.75rem', letterSpacing: 1 }}>
                    Topics to Review:
                  </h4>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                    {result.recommendedTopics.map((topic, i) => (
                      <span key={i} style={{ 
                        background: 'var(--bg-secondary)', border: '1px solid var(--border)', 
                        padding: '0.4rem 0.8rem', borderRadius: 50, fontSize: '0.85rem', color: 'var(--text-primary)'
                      }}>
                        <i className="bi bi-journal-bookmark" style={{ color: 'var(--accent-orange)' }}></i> {topic}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Answers Breakdown */}
            <h3 style={{ fontSize: '1.2rem', fontWeight: 800, marginTop: '2rem', marginBottom: '0.5rem' }}>Detailed Breakdown</h3>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {result.answers.map((ans, i) => (
                <div key={i} style={{ 
                  background: 'var(--bg-card)', border: `1px solid ${ans.isCorrect ? 'rgba(0,212,170,0.3)' : 'rgba(255,107,107,0.3)'}`, 
                  borderRadius: 'var(--radius-lg)', padding: '1.5rem',
                  borderLeft: `4px solid ${ans.isCorrect ? 'var(--secondary)' : 'var(--accent)'}`
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                    <h4 style={{ fontSize: '1rem', fontWeight: 600, margin: 0, lineHeight: 1.4, maxWidth: '85%' }}>
                      {i + 1}. {ans.questionText}
                    </h4>
                    <span style={{ 
                      background: ans.isCorrect ? 'rgba(0,212,170,0.1)' : 'rgba(255,107,107,0.1)',
                      color: ans.isCorrect ? 'var(--secondary)' : 'var(--accent)',
                      padding: '0.3rem 0.8rem', borderRadius: 50, fontSize: '0.8rem', fontWeight: 700
                    }}>
                      {ans.score} Points
                    </span>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '0.75rem', background: 'var(--bg-secondary)', padding: '1rem', borderRadius: 'var(--radius-md)' }}>
                    <div>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 1, fontWeight: 700 }}>Your Answer</span>
                      <p style={{ margin: '0.2rem 0 0', fontSize: '0.95rem', color: ans.isCorrect ? 'var(--secondary)' : 'var(--accent)', fontWeight: 600 }}>
                        {ans.providedAnswer || <i style={{ color: 'gray', fontWeight: 400 }}>No answer provided</i>}
                      </p>
                    </div>
                    
                    {!ans.isCorrect && (
                      <div style={{ paddingTop: '0.75rem', borderTop: '1px solid var(--border)' }}>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 1, fontWeight: 700 }}>Correct / Expected</span>
                        <p style={{ margin: '0.2rem 0 0', fontSize: '0.9rem', color: 'var(--text-primary)' }}>
                          {ans.correctAnswer}
                        </p>
                      </div>
                    )}
                  </div>

                  {ans.aiFeedback && (
                    <div style={{ marginTop: '1rem', display: 'flex', gap: '0.5rem', alignItems: 'flex-start' }}>
                      <span style={{ fontSize: '1rem' }}>💡</span>
                      <p style={{ fontSize: '0.85rem', color: 'var(--primary-light)', margin: 0, fontStyle: 'italic' }}>
                        {ans.aiFeedback}
                      </p>
                    </div>
                  )}

                </div>
              ))}
            </div>

            {/* Action Buttons */}
            <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', marginTop: '2rem' }}>
              <button className="btn-outline" onClick={() => navigate(`/exam/${courseId}`)}>
                <i className="bi bi-arrow-clockwise"></i> Retry Exam
              </button>
              <button className="btn-primary" onClick={() => navigate(`/course-video?id=${courseId}`)}>
                Return to Course <i className="bi bi-arrow-right"></i>
              </button>
            </div>

          </div>
        </div>
      </div>
      <AccessibilityToolbar />
    </>
  )
}
