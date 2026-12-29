const steps = [
  {
    number: '1.',
    title: 'Choose a PDF',
    description: 'Upload a resume up to 4 MB.',
    tone: 'bg-surface text-foreground',
  },
  {
    number: '2.',
    title: 'Text is extracted',
    description: 'The backend reads the text from your PDF.',
    tone: 'bg-primary text-black',
  },
  {
    number: '3.',
    title: 'Get practical feedback',
    description: 'Google Gemini generates your analysis.',
    tone: 'bg-black text-white',
  },
]

export default function SocialProof() {
  return (
    <section
      className="px-5 pb-24 pt-8 sm:px-8 md:pb-32 lg:px-[5%]"
      aria-labelledby="how-it-works-title"
    >
      <div className="mx-auto max-w-[1280px]">
        <h2
          id="how-it-works-title"
          className="mb-9 font-display text-4xl font-bold leading-tight tracking-[-0.035em] sm:mb-12 sm:text-5xl"
        >
          How it works
        </h2>
        <ol className="grid gap-6 md:grid-cols-3">
          {steps.map((step) => (
            <li
              key={step.number}
              className={`brutal-panel flex min-h-56 flex-col justify-between gap-8 p-6 sm:p-8 ${step.tone}`}
            >
              <span className="font-display text-5xl font-bold leading-none">
                {step.number}
              </span>
              <div>
                <h3 className="font-display text-2xl font-bold leading-tight sm:text-3xl">
                  {step.title}
                </h3>
                <p className="mt-3 max-w-[34ch] text-pretty text-base leading-relaxed text-current/80">
                  {step.description}
                </p>
              </div>
            </li>
          ))}
        </ol>
        <p className="mt-8 max-w-3xl border-t-[3px] border-ink pt-5 text-sm leading-relaxed text-muted-foreground sm:text-base">
          To generate feedback, the backend sends the text extracted from your
          resume to Google Gemini.
        </p>
      </div>
    </section>
  )
}
