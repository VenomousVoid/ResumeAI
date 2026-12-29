export default function Navbar({ theme, onToggleTheme }) {
  const isDark = theme === 'dark'

  return (
    <header className="absolute inset-x-0 top-0 z-30 border-b-[3px] border-ink bg-background/90">
      <nav
        aria-label="Main navigation"
        className="mx-auto flex h-[76px] max-w-[1440px] items-center justify-between gap-4 px-5 sm:px-8 lg:px-[5%]"
      >
        <a
          href="#main-content"
          className="flex items-center gap-3 text-foreground"
          aria-label="ResumeAI home"
        >
          <span className="flex h-11 w-11 items-center justify-center border-[3px] border-ink bg-primary font-display text-2xl font-bold text-black">
            R
          </span>
          <span className="font-display text-xl font-bold tracking-tight sm:text-2xl">
            ResumeAI
          </span>
        </a>

        <div className="flex items-center gap-4 sm:gap-6">
          <span className="hidden text-sm font-semibold sm:inline">
            No account needed
          </span>
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={`Switch to ${isDark ? 'light' : 'dark'} theme`}
            aria-pressed={isDark}
            title={`Switch to ${isDark ? 'light' : 'dark'} theme`}
            className="brutal-button flex h-11 w-11 items-center justify-center bg-surface text-foreground"
          >
            {isDark ? (
              <svg aria-hidden="true" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="4" />
                <path strokeLinecap="round" d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" />
              </svg>
            ) : (
              <svg aria-hidden="true" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M20.9 13A8.5 8.5 0 0111 3.1 8.5 8.5 0 1020.9 13z" />
              </svg>
            )}
          </button>
        </div>
      </nav>
    </header>
  )
}
