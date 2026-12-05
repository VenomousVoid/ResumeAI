import Button from '../ui/Button'

export default function FinalCTA() {
  return (
    <section className="py-16 md:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-xl border border-border bg-muted px-6 py-10 sm:px-10 sm:py-12">
          <div className="space-y-5">
            <h2 className="text-3xl font-semibold tracking-tight text-foreground md:text-4xl">
              Ready to review your resume?
            </h2>
            <p className="max-w-xl text-base leading-relaxed text-muted-foreground">
              Get an ATS estimate and practical suggestions based on your PDF.
            </p>
            <div className="pt-1">
              <Button href="#upload" size="lg">
                Upload a resume
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
