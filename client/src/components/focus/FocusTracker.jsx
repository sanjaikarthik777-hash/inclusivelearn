import { useEffect, useRef, useState } from 'react'
import { useAuth } from '../../contexts/AuthContext'
import { useToast } from '../../contexts/ToastContext'
import { useAccessibility } from '../../contexts/AccessibilityContext'

const IDLE_THRESHOLD = 5 * 60; // 5 minutes in seconds

export default function FocusTracker() {
  const { isLoggedIn, apiRequest } = useAuth()
  const { show } = useToast()
  const { blindMode } = useAccessibility()
  
  const activeDelta = useRef(0)
  const idleDelta = useRef(0)
  const lastActivity = useRef(Date.now())
  const hasAlerted = useRef(false)

  // Track user input
  useEffect(() => {
    if (!isLoggedIn) return

    const resetIdle = () => {
      lastActivity.current = Date.now()
      hasAlerted.current = false
    }

    const events = ['mousemove', 'keydown', 'mousedown', 'touchstart', 'scroll']
    events.forEach(e => window.addEventListener(e, resetIdle))

    return () => {
      events.forEach(e => window.removeEventListener(e, resetIdle))
    }
  }, [isLoggedIn])

  // Timer loop
  useEffect(() => {
    if (!isLoggedIn) return

    const timer = setInterval(() => {
      const now = Date.now()
      const idleSeconds = Math.floor((now - lastActivity.current) / 1000)

      if (idleSeconds > IDLE_THRESHOLD) {
        idleDelta.current += 1
        
        // Output alert if just crossed threshold
        if (!hasAlerted.current) {
          hasAlerted.current = true
          
          show('You seem idle. Do you need a break?', 'warning')
          
          if (blindMode) {
            const utterance = new SpeechSynthesisUtterance("You seem idle. Take a break if needed.")
            window.speechSynthesis.speak(utterance)
          }
        }
      } else {
        activeDelta.current += 1
      }
    }, 1000)

    return () => clearInterval(timer)
  }, [isLoggedIn, blindMode, show])

  // Sync with backend every 60 seconds
  useEffect(() => {
    if (!isLoggedIn) return

    const sync = async () => {
      if (activeDelta.current === 0 && idleDelta.current === 0) return

      const payload = {
        activeDelta: activeDelta.current,
        idleDelta: idleDelta.current
      }

      // Reset immediately to avoid double counting during latency
      activeDelta.current = 0
      idleDelta.current = 0

      try {
        const res = await apiRequest('POST', '/focus/track', payload)
        if (res.suggestion) {
          show(`💡 ${res.suggestion}`, 'info')
          if (blindMode) {
           window.speechSynthesis.speak(new SpeechSynthesisUtterance(res.suggestion))
          }
        }
      } catch (err) {
        console.error('Failed to sync focus data', err)
      }
    }

    const interval = setInterval(sync, 60000)
    return () => clearInterval(interval)
  }, [isLoggedIn, apiRequest, show, blindMode])

  // Pure tracking component, renders nothing natively.
  return null
}
