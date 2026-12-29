import { useEffect, useState } from 'react'
import Navbar from './components/layout/Navbar'
import Footer from './components/layout/Footer'
import Hero from './components/sections/Hero'
import UploadSection from './components/sections/UploadSection'
import Features from './components/sections/Features'
import SocialProof from './components/sections/SocialProof'
import FeatureTicker from './components/sections/FeatureTicker'

const THEME_STORAGE_KEY = 'resumeai-theme'

function getSystemTheme() {
  return window.matchMedia('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light'
}

function getInitialTheme() {
  const systemTheme = getSystemTheme()

  try {
    const storedTheme = window.localStorage.getItem(THEME_STORAGE_KEY)
    if (storedTheme === 'light' || storedTheme === 'dark') {
      return { theme: storedTheme, isManual: true }
    }
  } catch (error) {
    if (!(error instanceof DOMException && error.name === 'SecurityError')) {
      throw error
    }
    console.warn('Theme preference could not be loaded from local storage.', error)
  }

  return { theme: systemTheme, isManual: false }
}

function saveTheme(theme) {
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme)
  } catch (error) {
    if (
      error instanceof DOMException &&
      (error.name === 'SecurityError' || error.name === 'QuotaExceededError')
    ) {
      console.warn('Theme preference could not be saved to local storage.', error)
      return
    }
    throw error
  }
}

function App() {
  const [{ theme, isManual }, setThemeState] = useState(getInitialTheme)

  useEffect(() => {
    if (isManual) return undefined

    const colorScheme = window.matchMedia('(prefers-color-scheme: dark)')
    const syncSystemTheme = (event) => {
      setThemeState((current) => ({
        ...current,
        theme: event.matches ? 'dark' : 'light',
      }))
    }

    colorScheme.addEventListener('change', syncSystemTheme)
    return () => colorScheme.removeEventListener('change', syncSystemTheme)
  }, [isManual])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.documentElement.style.colorScheme = theme
    const themeColor = document.querySelector('meta[name="theme-color"]')
    if (themeColor) {
      themeColor.setAttribute(
        'content',
        theme === 'dark' ? '#0d0d0d' : '#f5f5f5',
      )
    }
  }, [theme])

  const toggleTheme = () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark'
    saveTheme(nextTheme)
    setThemeState({ theme: nextTheme, isManual: true })
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <a
        href="#main-content"
        className="fixed left-4 top-4 z-[100] -translate-y-20 border-[3px] border-ink bg-primary px-4 py-3 font-bold text-black shadow-[4px_4px_0_#0d0d0d] focus:translate-y-0"
      >
        Skip to content
      </a>
      <Navbar theme={theme} onToggleTheme={toggleTheme} />
      <main id="main-content" tabIndex={-1}>
        <Hero />
        <FeatureTicker />
        <UploadSection />
        <Features />
        <SocialProof />
      </main>
      <Footer />
    </div>
  )
}

export default App
