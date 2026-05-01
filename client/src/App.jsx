import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import { ThemeProvider } from './contexts/ThemeContext'
import { AccessibilityProvider } from './contexts/AccessibilityContext'
import { ToastProvider } from './contexts/ToastContext'

import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import Courses from './pages/Courses'
import CourseVideo from './pages/CourseVideo'
import AiTutor from './pages/AiTutor'
import AdminDashboard from './pages/admin/Dashboard'
import AdminLogin from './pages/admin/Login'
import ExamPage from './pages/ExamPage'
import ExamResult from './pages/ExamResult'
import FocusTracker from './components/focus/FocusTracker'
import FloatingStudyIcons from './components/ui/FloatingStudyIcons'
import StudyPlanner from './pages/StudyPlanner'
function ProtectedRoute({ children, adminOnly = false }) {
  const { isLoggedIn, user } = useAuth()
  if (!isLoggedIn) {
    return <Navigate to={adminOnly ? "/admin-login" : "/login"} replace />
  }
  if (adminOnly && user?.role !== 'admin') return <Navigate to="/courses" replace />
  return children
}

function AppRoutes() {
  return (
    <>
      <div className="scanline-overlay"></div>
      <FloatingStudyIcons />
      <FocusTracker />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/admin-login" element={<AdminLogin />} />
        <Route path="/register" element={<Register />} />
        <Route path="/courses" element={<Courses />} />
        <Route path="/course-video" element={<CourseVideo />} />
        <Route path="/exam/:courseId" element={<ProtectedRoute><ExamPage /></ProtectedRoute>} />
        <Route path="/exam/result/:courseId" element={<ProtectedRoute><ExamResult /></ProtectedRoute>} />
        <Route path="/study-plan" element={<ProtectedRoute><StudyPlanner /></ProtectedRoute>} />
        <Route path="/ai-tutor" element={<AiTutor />} />
        <Route path="/admin" element={
          <ProtectedRoute adminOnly>
            <AdminDashboard />
          </ProtectedRoute>
        } />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  )
}

export default function App() {
  return (
    <ThemeProvider>
      <AccessibilityProvider>
        <AuthProvider>
          <ToastProvider>
            <AppRoutes />
          </ToastProvider>
        </AuthProvider>
      </AccessibilityProvider>
    </ThemeProvider>
  )
}
