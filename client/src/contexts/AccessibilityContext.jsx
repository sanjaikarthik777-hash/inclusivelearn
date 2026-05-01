import { createContext, useContext, useState, useEffect, useCallback } from 'react'

const AccessibilityContext = createContext(null)

const DEFAULTS = { deafMode: false, blindMode: false, highContrast: false, largeFont: false }

export function AccessibilityProvider({ children }) {
  const [state, setState] = useState(() => {
    try { return { ...DEFAULTS, ...JSON.parse(localStorage.getItem('il-access')) } }
    catch { return DEFAULTS }
  })

  useEffect(() => {
    document.body.classList.toggle('high-contrast', state.highContrast)
    document.body.classList.toggle('large-font', state.largeFont)
    document.body.classList.toggle('deaf-mode', state.deafMode)
    document.body.classList.toggle('blind-mode', state.blindMode)
    localStorage.setItem('il-access', JSON.stringify(state))
  }, [state])

  const toggle = useCallback((mode) => {
    setState(prev => ({ ...prev, [mode]: !prev[mode] }))
  }, [])

  return (
    <AccessibilityContext.Provider value={{ ...state, toggle }}>
      {children}
    </AccessibilityContext.Provider>
  )
}

export const useAccessibility = () => useContext(AccessibilityContext)
