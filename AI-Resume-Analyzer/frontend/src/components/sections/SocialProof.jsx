const steps = [
  {
    number: '01',
    title: 'Choose a PDF',
    description: 'Upload a resume up to 5 MB.',
  },
  {
    number: '02',
    title: 'Text is extracted',
    description: 'The backend reads the text from your PDF.',
  },
  {
    number: '03',
    title: 'Get practical feedback',
    description: 'Google Gemini generates your analysis.',
  },
]

export default function SocialProof() {
  return (
    <section className="py-12 md:py-16" aria-labelledby="how-it-works-title">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-xl border border-border bg-surface p-6 shadow-sm sm:p-8">
          <h2
            id="how-it-works-title"
            className="text-2xl font-semibold tracking-tight text-foreground"
          >
            What to expect
          </h2>
          <ol className="mt-6 grid gap-6 md:grid-cols-3">
            {steps.map((step) => (
              <li key={step.number} className="flex gap-4">
                <span
                  aria-hidden="true"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-muted text-sm font-semibold text-primary"
                >
                  {step.number}
                </span>
                <div>
                  <h3 className="font-semibold text-foreground">{step.title}</h3>
                  <p className="mt-1 text-base leading-relaxed text-muted-foreground">
                    {step.description}
                  </p>
                </div>
              </li>
            ))}
          </ol>
          <p className="mt-6 border-t border-border pt-4 text-sm leading-relaxed text-muted-foreground">
            To generate feedback, the backend sends the text extracted from your
            resume to Google Gemini.
          </p>
        </div>
      </div>
    </section>
  )
}
