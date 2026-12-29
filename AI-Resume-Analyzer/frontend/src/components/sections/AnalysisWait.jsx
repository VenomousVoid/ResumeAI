import { useEffect, useRef, useState } from 'react'
import Button from '../ui/Button'

const CELL_COUNT = 16
const GRID_COLUMNS = 4

function nextBugPosition(current) {
  const offset = 1 + Math.floor(Math.random() * (CELL_COUNT - 1))
  return (current + offset) % CELL_COUNT
}

export default function AnalysisWait({
  progress,
  reportReady,
  onSkip,
  onShowReport,
}) {
  const [bugIndex, setBugIndex] = useState(6)
  const [points, setPoints] = useState(0)
  const [focusedIndex, setFocusedIndex] = useState(0)
  const [isInView, setIsInView] = useState(true)
  const [isDocumentVisible, setIsDocumentVisible] = useState(
    () => !document.hidden,
  )
  const [reducedMotion, setReducedMotion] = useState(() =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  const cellRefs = useRef([])
  const panelRef = useRef(null)
  const displayedProgress = Math.floor(progress)

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    const updatePreference = (event) => setReducedMotion(event.matches)

    preference.addEventListener('change', updatePreference)
    return () => preference.removeEventListener('change', updatePreference)
  }, [])

  useEffect(() => {
    const panel = panelRef.current
    if (!panel || !('IntersectionObserver' in window)) return undefined

    const observer = new IntersectionObserver(([entry]) => {
      setIsInView(entry.isIntersecting)
    })
    observer.observe(panel)

    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const updateVisibility = () => setIsDocumentVisible(!document.hidden)
    document.addEventListener('visibilitychange', updateVisibility)
    return () => document.removeEventListener('visibilitychange', updateVisibility)
  }, [])

  useEffect(() => {
    if (reducedMotion || !isInView || !isDocumentVisible) return undefined

    const timerId = window.setInterval(() => {
      setBugIndex((current) => nextBugPosition(current))
    }, 1100)

    return () => window.clearInterval(timerId)
  }, [isDocumentVisible, isInView, reducedMotion])

  const moveFocus = (event, index) => {
    const row = Math.floor(index / GRID_COLUMNS)
    const column = index % GRID_COLUMNS
    let nextIndex = index

    if (event.key === 'ArrowRight' && column < GRID_COLUMNS - 1) nextIndex += 1
    else if (event.key === 'ArrowLeft' && column > 0) nextIndex -= 1
    else if (event.key === 'ArrowDown' && row < GRID_COLUMNS - 1) nextIndex += GRID_COLUMNS
    else if (event.key === 'ArrowUp' && row > 0) nextIndex -= GRID_COLUMNS
    else if (event.key === 'Home') nextIndex = 0
    else if (event.key === 'End') nextIndex = CELL_COUNT - 1
    else return

    event.preventDefault()
    setFocusedIndex(nextIndex)
    cellRefs.current[nextIndex]?.focus()
  }

  const hitCell = (index) => {
    if (index !== bugIndex) return

    setPoints((score) => score + 1)
    setBugIndex((current) => nextBugPosition(current))
  }

  return (
    <div
      id="analysis-wait"
      ref={panelRef}
      className="brutal-panel grid gap-8 bg-surface p-5 sm:p-8 lg:grid-cols-[minmax(0,1fr)_minmax(300px,420px)] lg:items-center"
    >
      <div>
        <p className="font-display text-sm font-bold uppercase tracking-[0.12em] text-muted-foreground">
          {reportReady ? 'Analysis complete' : 'Reading your resume'}
        </p>
        <h3 className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-4xl">
          {reportReady ? 'Your report is ready.' : 'Bug hunt'}
        </h3>
        <p className="mt-3 max-w-xl leading-relaxed text-muted-foreground">
          {reportReady
            ? 'Squash the bug or skip straight to your report.'
            : 'Squash the bug before it moves. Your report will wait for you.'}
        </p>

        <p className="sr-only" role="status" aria-live="polite">
          {reportReady
            ? 'Analysis complete. Your report is ready.'
            : 'Analyzing your resume.'}
        </p>
        <div className="mt-7">
          <div className="mb-2 flex items-center justify-between gap-4 text-sm font-bold">
            <span>{reportReady ? 'Analysis complete' : 'Analyzing your resume'}</span>
            <span className="tabular-nums">{displayedProgress}%</span>
          </div>
          <div
            className="h-7 border-[3px] border-ink bg-background p-1"
            role="progressbar"
            aria-label="Resume analysis progress"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={displayedProgress}
          >
            <div
              className="h-full bg-primary transition-[width] duration-300 ease-out motion-reduce:transition-none"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
        {!reportReady && displayedProgress >= 89 && (
          <p className="mt-4 text-sm text-muted-foreground" role="status">
            Still working. You can keep waiting or cancel the analysis.
          </p>
        )}

        <p className="mt-5 font-display text-2xl font-bold tabular-nums" aria-live="polite">
          {points} {points === 1 ? 'bug' : 'bugs'} squashed
        </p>

        <div className="mt-6 flex flex-wrap gap-4">
          {reportReady && (
            <Button onClick={onShowReport}>
              See my report
            </Button>
          )}
          <Button variant="secondary" onClick={onSkip}>
            Skip game
          </Button>
        </div>
      </div>

      <div
        role="group"
        aria-label="Bug hunt board. Use arrow keys to move and Enter or Space to search a square."
        className="grid grid-cols-4 gap-2.5 border-[3px] border-ink bg-black p-3 sm:gap-3 sm:p-4"
      >
        {Array.from({ length: CELL_COUNT }, (_, index) => {
          const hasBug = index === bugIndex

          return (
            <button
              key={index}
              ref={(element) => {
                cellRefs.current[index] = element
              }}
              type="button"
              tabIndex={focusedIndex === index ? 0 : -1}
              onClick={() => hitCell(index)}
              onFocus={() => setFocusedIndex(index)}
              onKeyDown={(event) => moveFocus(event, index)}
              aria-label={`Grid square ${index + 1}${hasBug ? ', bug' : ''}`}
              className={`flex aspect-square min-h-12 items-center justify-center border-2 p-2 focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                hasBug
                  ? 'border-primary bg-primary'
                  : 'border-[#555] bg-[#222] hover:border-white'
              }`}
            >
              {hasBug && (
                <svg
                  aria-hidden="true"
                  className="analysis-bug-hop h-full w-full max-h-14"
                  viewBox="0 0 16 16"
                  shapeRendering="crispEdges"
                >
                  <path
                    fill="#0d0d0d"
                    d="M4 1h1v1h1v2h4V2h1V1h1v2h-1v1h1v2h3v1h-3v2h3v1h-3v2h1v1h1v2h-1v-1h-1v-1h-1v1h-1v1H6v-1H5v-1H4v1H3v1H2v-2h1v-1h1v-2H1V9h3V7H1V6h3V4h1V3H4z"
                  />
                  <path fill="#fff" d="M6 5h1v2H6zM9 5h1v2H9z" />
                  <path fill="#0d0d0d" d="M8 8h1v6H7V8z" />
                </svg>
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}
