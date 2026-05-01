import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { useToast } from '../../contexts/ToastContext'

const SECTIONS = [
  { id: 'overview',      icon: 'bi-grid-1x2', label: 'Overview' },
  { id: 'courses',       icon: 'bi-book',     label: 'Manage Courses' },
  { id: 'add-course',   icon: 'bi-plus-circle', label: 'Add Course' },
  { id: 'add-lesson',   icon: 'bi-play-btn', label: 'Add Lesson' },
  { id: 'subtitles',    icon: 'bi-badge-cc', label: 'Subtitles / AI' },
  { id: 'users',        icon: 'bi-people',   label: 'Users' },
]

function StatCard({ emoji, value, label, color, change }) {
  return (
    <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '1.5rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
        <div style={{ width: 50, height: 50, borderRadius: 'var(--radius-md)', background: color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.4rem' }}>{emoji}</div>
        <span style={{ color: 'var(--secondary)', fontSize: '0.8rem', fontWeight: 600 }}>{change}</span>
      </div>
      <div style={{ fontSize: '2rem', fontWeight: 900 }}>{value}</div>
      <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>{label}</div>
    </div>
  )
}

export default function AdminDashboard() {
  const [activeSection, setActiveSection] = useState('overview')
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [courseForm, setCourseForm] = useState({ title: '', description: '', category: 'Mathematics', level: 'Beginner', duration: '', instructor: '', thumbnail: '', videoUrl: '', tags: '' })
  const [lessonForm, setLessonForm] = useState({ courseId: '', title: '', description: '', duration: '', videoUrl: '' })
  const [sttVideoId, setSttVideoId] = useState('')
  const [sttResult, setSttResult] = useState(null)
  const [signText, setSignText] = useState('Hello, welcome to InclusiveLearn!')
  const [signResult, setSignResult] = useState(null)
  const [users, setUsers] = useState([])
  const [usersLoading, setUsersLoading] = useState(true)
  const { apiRequest, logout } = useAuth()
  const { show } = useToast()
  const navigate = useNavigate()

  useEffect(() => {
    fetch('/api/courses').then(r => r.json()).then(d => { setCourses(d); setLoading(false) }).catch(() => setLoading(false))
    apiRequest('GET', '/users').then(d => { setUsers(d); setUsersLoading(false) }).catch(() => setUsersLoading(false))
  }, [])

  const deleteCourse = async (id) => {
    if (!confirm('Delete this course?')) return
    try {
      await apiRequest('DELETE', `/courses/${id}`)
      setCourses(c => c.filter(x => x._id !== id))
      show('Course deleted', 'success')
    } catch { show('Delete failed', 'error') }
  }

  const addCourse = async (e) => {
    e.preventDefault()
    try {
      const tags = courseForm.tags.split(',').map(t => t.trim()).filter(Boolean)
      const newCourse = await apiRequest('POST', '/courses', { ...courseForm, tags })
      setCourses(c => [newCourse, ...c])
      show('✅ Course created!', 'success')
      setActiveSection('courses')
    } catch (err) { show(err.message, 'error') }
  }

  const addLesson = async (e) => {
    e.preventDefault()
    if (!lessonForm.courseId) return show('Please select a course', 'error')
    try {
      const course = courses.find(c => c._id === lessonForm.courseId)
      const newLesson = { title: lessonForm.title, description: lessonForm.description, duration: lessonForm.duration, videoUrl: lessonForm.videoUrl, order: (course?.lessons?.length || 0) + 1 }
      const updatedCourse = await apiRequest('PUT', `/courses/${lessonForm.courseId}`, { lessons: [...(course?.lessons || []), newLesson] })
      setCourses(c => c.map(x => x._id === updatedCourse._id ? updatedCourse : x))
      show('✅ Lesson added!', 'success')
      setLessonForm({ ...lessonForm, title: '', description: '', duration: '', videoUrl: '' })
    } catch (err) { show(err.message, 'error') }
  }

  const generateSubtitles = async () => {
    if (!sttVideoId) { show('Enter a video ID', 'warning'); return }
    try {
      const data = await apiRequest('POST', '/ai/transcribe', { videoId: sttVideoId })
      setSttResult(data)
      show('Subtitles generated!', 'success')
    } catch (err) { show(err.message, 'error') }
  }

  const testSign = async () => {
    try {
      const data = await apiRequest('POST', '/ai/sign-language', { text: signText })
      setSignResult(data)
      show('Sign data generated!', 'success')
    } catch (err) { show(err.message, 'error') }
  }

  const deleteUser = async (id) => {
    if (!confirm('Delete this user? This action cannot be undone.')) return
    try {
      await apiRequest('DELETE', `/users/${id}`)
      setUsers(u => u.filter(x => x._id !== id))
      show('User deleted successfully', 'success')
    } catch (err) {
      show(err.message || 'Failed to delete user', 'error')
    }
  }

  const formInput = (id, label, type = 'text', placeholder, extra = {}) => (
    <div style={{ marginBottom: '0.85rem' }}>
      <label style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 4, display: 'block' }}>{label}</label>
      <input type={type} value={courseForm[id] || ''} onChange={e => setCourseForm(f => ({ ...f, [id]: e.target.value }))} placeholder={placeholder}
        style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', color: 'var(--text-primary)', padding: '0.65rem 1rem', width: '100%', fontFamily: 'var(--font-primary)', fontSize: '0.9rem', outline: 'none' }} {...extra} />
    </div>
  )

  const formSelect = (id, label, options) => (
    <div style={{ marginBottom: '0.85rem' }}>
      <label style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 4, display: 'block' }}>{label}</label>
      <select value={courseForm[id]} onChange={e => setCourseForm(f => ({ ...f, [id]: e.target.value }))}
        style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', color: 'var(--text-primary)', padding: '0.65rem 1rem', width: '100%', fontFamily: 'var(--font-primary)', fontSize: '0.9rem', outline: 'none' }}>
        {options.map(o => <option key={o}>{o}</option>)}
      </select>
    </div>
  )

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '260px 1fr', minHeight: '100vh', background: 'var(--bg-primary)' }}>
      {/* Sidebar */}
      <div style={{ background: 'var(--bg-secondary)', borderRight: '1px solid var(--border)', padding: '1.5rem 1rem', display: 'flex', flexDirection: 'column', gap: 4, position: 'sticky', top: 0, height: '100vh', overflowY: 'auto' }}>
        <Link to="/" style={{ textDecoration: 'none', marginBottom: '1.25rem', paddingBottom: '1rem', borderBottom: '1px solid var(--border)' }}>
          <div style={{ fontSize: '1.3rem', fontWeight: 800, background: 'var(--gradient-primary)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>🧠 InclusiveLearn</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--accent-orange)', fontWeight: 600 }}>🛡️ Admin Panel</div>
        </Link>

        {SECTIONS.map(s => (
          <button key={s.id} className={`admin-nav-link${activeSection === s.id ? ' active' : ''}`} onClick={() => setActiveSection(s.id)}>
            <i className={`bi ${s.icon}`}></i> {s.label}
          </button>
        ))}

        <div style={{ marginTop: 'auto', paddingTop: '1rem', borderTop: '1px solid var(--border)' }}>
          <Link to="/courses" className="admin-nav-link"><i className="bi bi-eye"></i> View Site</Link>
          <button className="admin-nav-link" onClick={() => { logout(); navigate('/') }}><i className="bi bi-box-arrow-right"></i> Logout</button>
        </div>
      </div>

      {/* Main Content */}
      <div style={{ padding: '2rem', overflowY: 'auto' }}>
        {/* OVERVIEW */}
        {activeSection === 'overview' && (
          <div>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '0.3rem' }}>Admin Dashboard</h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '2rem' }}>Manage courses, users, and AI features</p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(200px,1fr))', gap: '1rem', marginBottom: '2rem' }}>
              <StatCard emoji="👥" value={users.filter(u => u.role === 'student').length} label="Total Students" color="rgba(108,99,255,0.12)" change="Live" />
              <StatCard emoji="📚" value={courses.length} label="Total Courses" color="rgba(0,212,170,0.12)" change="Live" />
              <StatCard emoji="▶️" value="1.2K" label="Views Today" color="rgba(255,159,67,0.12)" change="+8%" />
              <StatCard emoji="🛡️" value={users.filter(u => u.role === 'admin').length} label="Admins" color="rgba(255,107,107,0.12)" change="Security" />
            </div>

            <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', overflow: 'hidden' }}>
              <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h5 style={{ margin: 0, fontWeight: 700 }}>📚 Recent Courses</h5>
                <button className="btn-primary" style={{ padding: '0.4rem 1rem', fontSize: '0.85rem' }} onClick={() => setActiveSection('add-course')}>
                  <i className="bi bi-plus"></i> Add Course
                </button>
              </div>
              <table className="admin-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead><tr><th>Title</th><th>Category</th><th>Level</th><th>Students</th><th>Rating</th><th>Actions</th></tr></thead>
                <tbody>
                  {loading
                    ? <tr><td colSpan={6} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}><div className="loading-spinner" style={{ margin: '0 auto' }}></div></td></tr>
                    : courses.slice(0, 6).map(c => (
                      <tr key={c._id}>
                        <td style={{ fontWeight: 600, fontSize: '0.88rem' }}>{c.title}</td>
                        <td style={{ color: 'var(--text-secondary)', fontSize: '0.83rem' }}>{c.category}</td>
                        <td><span className={`course-badge badge-${(c.level || 'Beginner').toLowerCase()}`}>{c.level}</span></td>
                        <td style={{ fontSize: '0.83rem', color: 'var(--text-secondary)' }}>{(c.enrolledCount || 0).toLocaleString()}</td>
                        <td style={{ fontSize: '0.83rem' }}>⭐ {c.rating}</td>
                        <td>
                          <div style={{ display: 'flex', gap: 8 }}>
                            <Link to={`/course-video?id=${c._id}`} style={{ fontSize: '0.8rem', color: 'var(--primary)' }}>View</Link>
                            <button onClick={() => deleteCourse(c._id)} style={{ fontSize: '0.8rem', color: 'var(--accent)', background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>Delete</button>
                          </div>
                        </td>
                      </tr>
                    ))
                  }
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* MANAGE COURSES */}
        {activeSection === 'courses' && (
          <div>
            <h2 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '1.5rem' }}>📚 Manage Courses</h2>
            <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', overflow: 'hidden' }}>
              <table className="admin-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead><tr><th>Course</th><th>Category</th><th>Level</th><th>Students</th><th>Actions</th></tr></thead>
                <tbody>
                  {courses.map(c => (
                    <tr key={c._id}>
                      <td style={{ fontWeight: 600, fontSize: '0.88rem' }}>{c.title}</td>
                      <td style={{ fontSize: '0.83rem', color: 'var(--text-secondary)' }}>{c.category}</td>
                      <td><span className={`course-badge badge-${(c.level || 'Beginner').toLowerCase()}`}>{c.level}</span></td>
                      <td style={{ fontSize: '0.83rem', color: 'var(--text-secondary)' }}>{(c.enrolledCount || 0).toLocaleString()}</td>
                      <td>
                        <div style={{ display: 'flex', gap: 8 }}>
                          <Link to={`/course-video?id=${c._id}`} style={{ fontSize: '0.8rem', color: 'var(--primary)' }}>View</Link>
                          <button onClick={() => deleteCourse(c._id)} style={{ fontSize: '0.8rem', color: 'var(--accent)', background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>Delete</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ADD COURSE */}
        {activeSection === 'add-course' && (
          <div>
            <h2 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '1.5rem' }}>➕ Add New Course</h2>
            <div className="glass-card" style={{ padding: '2rem' }}>
              <form onSubmit={addCourse}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(240px,1fr))', gap: '0.75rem' }}>
                  {formInput('title', 'Course Title *', 'text', 'e.g. Advanced Mathematics')}
                  {formSelect('category', 'Category *', ['Mathematics', 'Science', 'Language', 'Technology', 'History', 'Arts'])}
                  {formSelect('level', 'Level', ['Beginner', 'Intermediate', 'Advanced'])}
                  {formInput('duration', 'Duration', 'text', 'e.g. 2h 30m')}
                  {formInput('instructor', 'Instructor', 'text', 'Instructor name')}
                  {formInput('thumbnail', 'Thumbnail URL', 'url', 'https://...')}
                  {formInput('videoUrl', 'Video URL', 'url', 'https://...')}
                  {formInput('tags', 'Tags (comma-sep)', 'text', 'algebra, equations')}
                </div>
                <div style={{ marginBottom: '1.25rem' }}>
                  <label style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 4, display: 'block' }}>Description *</label>
                  <textarea value={courseForm.description} onChange={e => setCourseForm(f => ({ ...f, description: e.target.value }))} placeholder="Course description..." rows={3} required
                    style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', color: 'var(--text-primary)', padding: '0.65rem 1rem', width: '100%', fontFamily: 'var(--font-primary)', fontSize: '0.9rem', outline: 'none', resize: 'vertical' }}></textarea>
                </div>
                <button type="submit" className="btn-primary"><i className="bi bi-plus-circle"></i> Create Course</button>
              </form>
            </div>
          </div>
        )}

        {/* ADD LESSON */}
        {activeSection === 'add-lesson' && (
          <div>
            <h2 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '1.5rem' }}>▶️ Add Lesson Video</h2>
            <div className="glass-card" style={{ padding: '2rem' }}>
              <form onSubmit={addLesson}>
                <div style={{ marginBottom: '1.25rem' }}>
                  <label style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 4, display: 'block' }}>Select Course *</label>
                  <select value={lessonForm.courseId} onChange={e => setLessonForm(f => ({ ...f, courseId: e.target.value }))} required style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', color: 'var(--text-primary)', padding: '0.65rem 1rem', width: '100%', fontFamily: 'var(--font-primary)', fontSize: '0.9rem', outline: 'none' }}>
                    <option value="" disabled>-- Choose a Course --</option>
                    {courses.map(c => <option key={c._id} value={c._id}>{c.title}</option>)}
                  </select>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(240px,1fr))', gap: '0.75rem', marginBottom: '1.25rem' }}>
                  <div style={{ marginBottom: '0.85rem' }}>
                    <label style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 4, display: 'block' }}>Lesson Title *</label>
                    <input type="text" value={lessonForm.title} onChange={e => setLessonForm(f => ({ ...f, title: e.target.value }))} required placeholder="e.g. Introduction to Variables" style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', color: 'var(--text-primary)', padding: '0.65rem 1rem', width: '100%', fontFamily: 'var(--font-primary)', fontSize: '0.9rem', outline: 'none' }} />
                  </div>
                  <div style={{ marginBottom: '0.85rem' }}>
                    <label style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 4, display: 'block' }}>Video URL (MP4) *</label>
                    <input type="url" value={lessonForm.videoUrl} onChange={e => setLessonForm(f => ({ ...f, videoUrl: e.target.value }))} required placeholder="https://..." style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', color: 'var(--text-primary)', padding: '0.65rem 1rem', width: '100%', fontFamily: 'var(--font-primary)', fontSize: '0.9rem', outline: 'none' }} />
                  </div>
                  <div style={{ marginBottom: '0.85rem' }}>
                    <label style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 4, display: 'block' }}>Duration *</label>
                    <input type="text" value={lessonForm.duration} onChange={e => setLessonForm(f => ({ ...f, duration: e.target.value }))} required placeholder="e.g. 15:00" style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', color: 'var(--text-primary)', padding: '0.65rem 1rem', width: '100%', fontFamily: 'var(--font-primary)', fontSize: '0.9rem', outline: 'none' }} />
                  </div>
                </div>
                <div style={{ marginBottom: '1.25rem' }}>
                  <label style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 4, display: 'block' }}>Description</label>
                  <textarea value={lessonForm.description} onChange={e => setLessonForm(f => ({ ...f, description: e.target.value }))} placeholder="Lesson description..." rows={3} style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', color: 'var(--text-primary)', padding: '0.65rem 1rem', width: '100%', fontFamily: 'var(--font-primary)', fontSize: '0.9rem', outline: 'none', resize: 'vertical' }}></textarea>
                </div>
                <button type="submit" className="btn-primary"><i className="bi bi-play-btn"></i> Add Lesson Video</button>
              </form>
            </div>
          </div>
        )}

        {/* SUBTITLES/AI */}
        {activeSection === 'subtitles' && (
          <div>
            <h2 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '1.5rem' }}>🤟 Subtitles & AI Features</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(300px,1fr))', gap: '1.5rem' }}>
              <div className="glass-card" style={{ padding: '1.5rem' }}>
                <h5 style={{ fontWeight: 700, marginBottom: '0.75rem' }}>🔤 Generate Subtitles (AI)</h5>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>Use AI Speech-to-Text to generate subtitles from video audio.</p>
                <input value={sttVideoId} onChange={e => setSttVideoId(e.target.value)} placeholder="Enter video ID or course ID"
                  style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', color: 'var(--text-primary)', padding: '0.65rem 1rem', width: '100%', marginBottom: '0.75rem', fontFamily: 'var(--font-primary)', fontSize: '0.9rem', outline: 'none' }} />
                <button className="btn-primary" onClick={generateSubtitles}><i className="bi bi-mic"></i> Generate Subtitles</button>
                {sttResult && <div style={{ marginTop: '1rem', background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: '0.75rem', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                  ✅ Generated {sttResult.transcript?.length || 0} subtitle entries
                </div>}
              </div>
              <div className="glass-card" style={{ padding: '1.5rem' }}>
                <h5 style={{ fontWeight: 700, marginBottom: '0.75rem' }}>🤟 Sign Language Test</h5>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>Test the sign language AI with any text.</p>
                <textarea value={signText} onChange={e => setSignText(e.target.value)} rows={2}
                  style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', color: 'var(--text-primary)', padding: '0.65rem 1rem', width: '100%', marginBottom: '0.75rem', fontFamily: 'var(--font-primary)', fontSize: '0.9rem', outline: 'none', resize: 'none' }}></textarea>
                <button className="btn-primary" onClick={testSign}><i className="bi bi-hand-index"></i> Test Sign Language</button>
                {signResult && <div style={{ marginTop: '1rem', background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: '0.75rem', fontSize: '0.82rem' }}>
                  ✅ {signResult.animations?.length || 0} gestures generated
                  <div style={{ marginTop: 6, display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                    {(signResult.animations || []).map((a, i) => <span key={i} className="gesture-chip">{a.word}</span>)}
                  </div>
                </div>}
              </div>
            </div>
          </div>
        )}

        {/* USERS */}
        {activeSection === 'users' && (
          <div>
            <h2 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '1.5rem' }}>👥 Manage Users</h2>
            <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', overflow: 'hidden' }}>
              <table className="admin-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Joined</th><th>Actions</th></tr></thead>
                <tbody>
                  {usersLoading 
                    ? <tr><td colSpan={5} style={{ textAlign: 'center', padding: '2rem' }}><div className="loading-spinner" style={{ margin: '0 auto' }}></div></td></tr>
                    : users.map(u => (
                    <tr key={u._id}>
                      <td style={{ fontWeight: 600, fontSize: '0.88rem' }}>{u.name}</td>
                      <td style={{ fontSize: '0.83rem', color: 'var(--text-secondary)' }}>{u.email}</td>
                      <td><span className={`course-badge badge-${u.role === 'admin' ? 'intermediate' : 'beginner'}`}>{u.role}</span></td>
                      <td style={{ fontSize: '0.83rem', color: 'var(--text-secondary)' }}>{new Date(u.createdAt).toLocaleDateString()}</td>
                      <td>
                        <button onClick={() => deleteUser(u._id)} style={{ color: 'var(--accent)', background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.8rem' }}>Delete</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
