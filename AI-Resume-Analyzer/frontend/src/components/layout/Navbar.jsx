import { useState, useEffect } from 'react'
import Button from '../ui/Button'

const navLinks = [
  { label: 'Upload', href: '#upload' },
  { label: 'Features', href: '#features' },
]

export default function Navbar() {
  const [activeSection, setActiveSection] = useState('')

  useEffect(() => {
    const handleScroll = () => {
      const scrollPosition = window.scrollY + 150 // adjusted offset for active section highlighting
      
      let active = ''
      for (const link of navLinks) {
        const id = link.href.substring(1)
        const el = document.getElementById(id)
        if (el) {
          const top = el.offsetTop
          const height = el.offsetHeight
          if (scrollPosition >= top && scrollPosition < top + height) {
            active = link.href
            break
          }
        }
      }
      
      // If we are near the top, reset active state
      if (window.scrollY < 120) {
        active = ''
      }
      
      setActiveSection(active)
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    handleScroll()
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-surface/95 backdrop-blur">
      <nav aria-label="Main navigation" className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <a href="#main-content" className="group flex shrink-0 items-center gap-2.5 text-primary">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-sm font-bold text-background transition-colors group-hover:bg-secondary">
            R
          </span>
          <span className="text-lg font-semibold tracking-tight">
            ResumeAI
          </span>
        </a>

        <ul className="flex items-center gap-3 sm:gap-6">
          {navLinks.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                aria-current={activeSection === link.href ? 'location' : undefined}
                className={`relative py-2 text-sm font-medium transition-colors duration-200 ${
                  activeSection === link.href
                    ? 'text-primary'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {link.label}
                {activeSection === link.href && (
                  <span className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-secondary" />
                )}
              </a>
            </li>
          ))}
        </ul>

        <div className="hidden shrink-0 sm:block">
          <Button href="#upload" size="sm">
            Get started
          </Button>
        </div>
      </nav>
    </header>
  )
}
