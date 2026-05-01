import { createContext, useContext, useState, useEffect, useCallback } from 'react'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('il-user')) } catch { return null }
  })
  const [token, setToken] = useState(() => localStorage.getItem('il-token'))

  const login = useCallback(async (email, password) => {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.message || 'Login failed')
    localStorage.setItem('il-token', data.token)
    localStorage.setItem('il-user', JSON.stringify(data.user))
    setToken(data.token)
    setUser(data.user)
    return data.user
  }, [])

  const register = useCallback(async (payload) => {
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.message || 'Registration failed')
    localStorage.setItem('il-token', data.token)
    localStorage.setItem('il-user', JSON.stringify(data.user))
    setToken(data.token)
    setUser(data.user)
    return data.user
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem('il-token')
    localStorage.removeItem('il-user')
    setToken(null)
    setUser(null)
  }, [])

  const apiRequest = useCallback(async (method, endpoint, body = null) => {
    const headers = { 'Content-Type': 'application/json' }
    if (token) headers['Authorization'] = `Bearer ${token}`
    const config = { method, headers }
    if (body) config.body = JSON.stringify(body)
    const res = await fetch(`/api${endpoint}`, config)
    const data = await res.json()
    if (!res.ok) throw new Error(data.message || 'Request failed')
    return data
  }, [token])

  return (
    <AuthContext.Provider value={{ user, token, login, register, logout, apiRequest, isLoggedIn: !!token }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
