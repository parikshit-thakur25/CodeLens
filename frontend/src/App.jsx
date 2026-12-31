import React, { useState, useEffect } from 'react'
import LandingPage from './components/LandingPage'
import StudioComingSoon from './components/StudioComingSoon'

export default function App() {
  const [currentView, setCurrentView] = useState('landing')

  const [isLight, setIsLight] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('codelens:color_scheme') === 'light'
    }
    return false
  })

  useEffect(() => {
    if (typeof window === 'undefined') return
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual'
    }
    if (window.location.hash) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search)
    }
    window.scrollTo(0, 0)
  }, [])

  useEffect(() => {
    try {
      localStorage.setItem('codelens:color_scheme', isLight ? 'light' : 'dark')
    } catch (_) {}
  }, [isLight])

  useEffect(() => {
    const onHashChange = () => {
      if (window.location.hash === '#studio') {
        setCurrentView('studio')
      } else {
        setCurrentView('landing')
      }
    }
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  if (currentView === 'studio') {
    return (
      <StudioComingSoon
        isLight={isLight}
        onToggleTheme={() => setIsLight((v) => !v)}
        onBackHome={() => {
          if (typeof window !== 'undefined') {
            window.history.replaceState(null, '', window.location.pathname + window.location.search)
            window.scrollTo(0, 0)
          }
          setCurrentView('landing')
        }}
      />
    )
  }

  return (
    <LandingPage
      isLight={isLight}
      onToggleTheme={() => setIsLight((v) => !v)}
      onLaunchStudio={() => {
        if (typeof window !== 'undefined') window.location.hash = 'studio'
        setCurrentView('studio')
      }}
    />
  )
}
