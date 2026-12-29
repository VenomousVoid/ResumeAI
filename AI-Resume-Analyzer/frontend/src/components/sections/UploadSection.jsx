import { useCallback, useEffect, useRef, useState } from 'react'
import Button from '../ui/Button'
import AnalysisResults from './AnalysisResults'
import AnalysisWait from './AnalysisWait'
import { ANALYZE_URL } from '../../config/api'
import { hasAnalysisContent, mapAnalysis } from '../../utils/mapAnalysis'

function formatSize(bytes) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function ProgressOnly({ progress }) {
  const displayedProgress = Math.floor(progress)

  return (
    <div className="brutal-panel bg-surface p-5 sm:p-8">
      <p className="sr-only" role="status" aria-live="polite">
        Analyzing your resume.
      </p>
      <div className="mb-2 flex items-center justify-between gap-4 text-sm font-bold">
        <span>Analyzing your resume</span>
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
      <p className="mt-4 text-sm text-muted-foreground">
        {displayedProgress >= 89
          ? 'Still working. You can keep waiting or cancel the analysis.'
          : 'The report will appear as soon as the analysis is complete.'}
      </p>
    </div>
  )
}

export default function UploadSection() {
  const inputRef = useRef(null)
  const abortControllerRef = useRef(null)
  const gameSkippedRef = useRef(false)

  const [file, setFile] = useState(null)
  const [isDragging, setIsDragging] = useState(false)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [progress, setProgress] = useState(0)
  const [isGameDismissed, setIsGameDismissed] = useState(false)
  const [reportReady, setReportReady] = useState(false)
  const [message, setMessage] = useState('')
  const [messageType, setMessageType] = useState('info')
  const [analysisFailed, setAnalysisFailed] = useState(false)
  const [analysis, setAnalysis] = useState(null)

  const handleFile = useCallback((selected) => {
    if (!selected || isAnalyzing) return

    const hasPdfExtension = selected.name.toLowerCase().endsWith('.pdf')
    const isPdf =
      hasPdfExtension &&
      (!selected.type || selected.type === 'application/pdf')

    if (!isPdf) {
      setMessage('Please upload a PDF file.')
      setMessageType('error')
      return
    }

    const maxSize = 4 * 1024 * 1024
    if (selected.size > maxSize) {
      setMessage('File is too large. Maximum size is 4MB.')
      setMessageType('error')
      return
    }

    setFile(selected)
    setMessage('')
    setAnalysisFailed(false)
    setAnalysis(null)
    setProgress(0)
    setReportReady(false)
  }, [isAnalyzing])

  useEffect(() => {
    if (!isAnalyzing) return undefined

    const timerId = window.setInterval(() => {
      setProgress((current) =>
        Math.min(89, current + Math.max(0.15, (89 - current) * 0.045)),
      )
    }, 500)

    return () => window.clearInterval(timerId)
  }, [isAnalyzing])

  useEffect(
    () => () => {
      abortControllerRef.current?.abort()
    },
    [],
  )

  const onAnalyze = async () => {
    if (!file || isAnalyzing) return

    const controller = new AbortController()
    abortControllerRef.current = controller
    gameSkippedRef.current = false

    setIsAnalyzing(true)
    setProgress(5)
    setIsGameDismissed(false)
    setReportReady(false)
    setMessage('')
    setMessageType('info')
    setAnalysisFailed(false)
    setAnalysis(null)

    const formData = new FormData()
    formData.append('resume', file)

    try {
      const response = await fetch(ANALYZE_URL, {
        method: 'POST',
        body: formData,
        signal: controller.signal,
      })

      let result
      try {
        result = await response.json()
      } catch (error) {
        if (error?.name === 'AbortError') throw error
        throw new Error(
          'The server returned an unreadable response. Please retry.',
          { cause: error },
        )
      }

      if (!response.ok || !result?.success) {
        const serverMessage =
          typeof result?.message === 'string' && result.message.trim()
            ? result.message
            : 'Resume analysis failed. Please retry.'
        throw new Error(serverMessage)
      }

      const mapped = mapAnalysis(result.data)

      if (!hasAnalysisContent(mapped)) {
        throw new Error('No usable report details were returned. Please retry.')
      }

      setAnalysis(mapped)
      setProgress(100)
      setMessage('')
      setReportReady(!gameSkippedRef.current)
    } catch (error) {
      if (error?.name === 'AbortError') return

      const messageText =
        error?.message === 'Failed to fetch'
          ? 'Cannot reach the backend. Make sure it is running on port 5000.'
          : error?.message || 'Something went wrong. Please try again.'

      setProgress(0)
      setReportReady(false)
      setMessage(messageText)
      setMessageType('error')
      setAnalysisFailed(true)
    } finally {
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null
        setIsAnalyzing(false)
      }
    }
  }

  const onClear = () => {
    abortControllerRef.current?.abort()
    abortControllerRef.current = null
    gameSkippedRef.current = false
    setFile(null)
    setMessage('')
    setAnalysisFailed(false)
    setAnalysis(null)
    setProgress(0)
    setReportReady(false)
    setIsGameDismissed(false)
    setIsAnalyzing(false)
    if (inputRef.current) inputRef.current.value = ''
  }

  const onCancelAnalysis = () => {
    abortControllerRef.current?.abort()
    abortControllerRef.current = null
    gameSkippedRef.current = false
    setAnalysis(null)
    setProgress(0)
    setReportReady(false)
    setIsGameDismissed(false)
    setIsAnalyzing(false)
    setMessage('')
    setMessageType('info')
    setAnalysisFailed(false)
  }

  const onSkipGame = () => {
    gameSkippedRef.current = true
    setIsGameDismissed(true)
    if (reportReady) setReportReady(false)
  }

  const onShowReport = () => {
    gameSkippedRef.current = true
    setIsGameDismissed(true)
    setReportReady(false)
  }

  const showWaitState = isAnalyzing || reportReady
  const showError = messageType === 'error'

  return (
    <section id="upload" className="px-5 py-20 sm:px-8 md:py-28 lg:px-[5%]">
      <div className="mx-auto max-w-[1280px]">
        <div className="mb-9 max-w-3xl sm:mb-12">
          <h2 className="font-display text-4xl font-bold leading-tight tracking-[-0.035em] sm:text-5xl">
            Your turn
          </h2>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted-foreground">
            Choose a PDF to get an ATS estimate and practical feedback.
          </p>
        </div>

        <div className="brutal-panel mx-auto max-w-[1100px] bg-surface p-5 sm:p-8 lg:p-10">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(220px,0.65fr)] lg:items-center">
            <div className="space-y-5">
              <input
                ref={inputRef}
                type="file"
                accept=".pdf,application/pdf"
                className="hidden"
                aria-hidden="true"
                tabIndex={-1}
                disabled={isAnalyzing}
                onChange={(event) => {
                  handleFile(event.currentTarget.files?.[0])
                  event.currentTarget.value = ''
                }}
              />
              <button
                type="button"
                disabled={isAnalyzing}
                aria-describedby="upload-instructions"
                onClick={() => inputRef.current?.click()}
                onDragOver={(event) => {
                  event.preventDefault()
                  setIsDragging(true)
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(event) => {
                  event.preventDefault()
                  setIsDragging(false)
                  handleFile(event.dataTransfer.files?.[0])
                }}
                className={`brutal-button flex min-h-[220px] w-full flex-col items-center justify-center p-6 text-center disabled:cursor-wait ${
                  isDragging
                    ? 'bg-primary text-black'
                    : 'bg-background text-foreground hover:bg-primary hover:text-black'
                }`}
              >
                <svg
                  aria-hidden="true"
                  className="mb-4 h-10 w-10"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 16V4m0 0L7 9m5-5 5 5M4 16v3h16v-3"
                  />
                </svg>
                <span className="font-display text-3xl font-bold sm:text-4xl">
                  {file ? 'Replace your PDF' : 'Choose your PDF'}
                </span>
                <span className="mt-3 text-sm font-medium">
                  Drag and drop or browse · PDF only, up to 4 MB
                </span>
              </button>
              <span id="upload-instructions" className="sr-only">
                PDF files up to 4 megabytes. You can also drag and drop a file.
              </span>

              {file && (
                <div className="flex flex-wrap items-center justify-between gap-3 border-t-2 border-ink pt-4">
                  <p className="min-w-0 break-all text-sm font-semibold">
                    {file.name}{' '}
                    <span className="font-normal text-muted-foreground">
                      ({formatSize(file.size)})
                    </span>
                  </p>
                </div>
              )}

              {!analysis && !showWaitState && (
                <div className="flex flex-wrap gap-4">
                  <Button
                    size="lg"
                    disabled={!file || isAnalyzing}
                    onClick={onAnalyze}
                    aria-busy={isAnalyzing}
                  >
                    {analysisFailed ? 'Retry analysis' : 'Analyze resume'}
                  </Button>
                  {file && (
                    <Button variant="secondary" size="lg" onClick={onClear}>
                      Clear file
                    </Button>
                  )}
                </div>
              )}

              {message && (
                <p
                  role={showError ? 'alert' : 'status'}
                  className={`text-sm font-semibold ${
                    showError ? 'text-destructive' : 'text-muted-foreground'
                  }`}
                >
                  {message}
                </p>
              )}
            </div>

            <div className="border-t-[3px] border-ink pt-6 lg:border-l-[3px] lg:border-t-0 lg:pl-8 lg:pt-0">
              <h3 className="font-display text-2xl font-bold">Before you upload</h3>
              <ul className="mt-4 space-y-3 text-sm leading-relaxed text-muted-foreground">
                <li className="flex gap-3">
                  <span aria-hidden="true" className="font-bold text-foreground">01</span>
                  <span>Use a text-based PDF resume.</span>
                </li>
                <li className="flex gap-3">
                  <span aria-hidden="true" className="font-bold text-foreground">02</span>
                  <span>Keep the file at or below 4 MB.</span>
                </li>
                <li className="flex gap-3">
                  <span aria-hidden="true" className="font-bold text-foreground">03</span>
                  <span>No account is needed to get started.</span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {showWaitState && !isGameDismissed && (
          <div className="mt-8">
            <AnalysisWait
              progress={progress}
              reportReady={reportReady}
              onSkip={onSkipGame}
              onShowReport={onShowReport}
            />
            {isAnalyzing && file && (
              <div className="mt-4 flex justify-end">
                <Button variant="secondary" onClick={onCancelAnalysis}>
                  Cancel analysis
                </Button>
              </div>
            )}
          </div>
        )}

        {showWaitState && isGameDismissed && (
          <div className="mt-8">
            {isAnalyzing ? (
              <>
                <ProgressOnly progress={progress} />
                <div className="mt-4 flex justify-end">
                  <Button variant="secondary" onClick={onCancelAnalysis}>
                    Cancel analysis
                  </Button>
                </div>
              </>
            ) : null}
          </div>
        )}

        {analysis && !reportReady && (
          <div className="mt-12">
            <AnalysisResults data={analysis} onReset={onClear} />
          </div>
        )}
      </div>
    </section>
  )
}
