import Button from '../ui/Button'

export default function Hero() {
  return (
    <section className="py-16 md:py-24">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 sm:px-6 md:grid-cols-[1.15fr_0.85fr] lg:px-8">
        <div className="space-y-6">
          <p className="inline-flex items-center rounded-full border border-border bg-surface px-3 py-1.5 text-sm font-medium text-primary">
            AI-assisted resume review
          </p>

          <h1 className="max-w-3xl text-4xl font-semibold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
            Make your resume clearer and more job-ready.
          </h1>

          <p className="max-w-2xl text-base leading-relaxed text-muted-foreground md:text-lg">
            Upload a PDF to get an ATS score, formatting suggestions, keyword
            improvements, and possible skill gaps.
          </p>

          <div className="flex flex-col gap-3 sm:flex-row">
            <Button href="#upload" size="lg">
              Review my resume
            </Button>
            <Button href="#features" variant="secondary" size="lg">
              Explore the feedback
            </Button>
          </div>

          <p className="text-sm text-muted-foreground">
            PDF only · Up to 5 MB · No account required
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-surface p-6 shadow-sm md:p-8">
          <p className="text-sm font-semibold text-primary">Your review includes</p>
          <ul className="mt-5 space-y-4 text-sm text-muted-foreground">
            {[
              'An ATS compatibility estimate',
              'Formatting and keyword suggestions',
              'Potential skills to highlight',
            ].map((item) => (
              <li key={item} className="flex items-start gap-3">
                <span
                  aria-hidden="true"
                  className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-muted text-primary"
                >
                  <svg className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="none">
                    <path
                      d="m5 10 3.2 3.2L15.5 6"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
