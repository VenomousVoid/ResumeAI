export default function Footer() {
  return (
    <footer className="border-t-[12px] border-primary bg-black px-5 pb-8 pt-16 text-white sm:px-8 sm:pt-20 lg:px-[5%]">
      <div className="mx-auto max-w-[1280px]">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.3fr_0.7fr_1fr_0.8fr] lg:gap-12">
          <div>
            <a href="#main-content" className="font-display text-4xl font-bold text-primary">
              ResumeAI
            </a>
            <p className="mt-4 max-w-xs leading-relaxed text-white/75">
              Get a clear ATS estimate and actionable suggestions from your resume text.
            </p>
          </div>

          <div>
            <h2 className="font-display text-xl font-bold">Explore</h2>
            <a
              href="#upload"
              className="mt-3 inline-block min-h-11 py-2 text-white/75 underline decoration-2 underline-offset-4 hover:text-primary"
            >
              Upload a resume
            </a>
          </div>

          <div>
            <h2 className="font-display text-xl font-bold">Developer Info</h2>
            <p className="mt-3 font-semibold">Aryan Mehta</p>
            <a
              href="tel:+917495841168"
              className="mt-1 inline-block min-h-11 py-2 text-white/75 underline decoration-2 underline-offset-4 hover:text-primary"
            >
              +91 7495841168
            </a>
          </div>

          <div>
            <h2 className="font-display text-xl font-bold">Connect</h2>
            <div className="mt-3 flex flex-wrap gap-3">
              <a
                href="https://github.com/VenomousVoid"
                target="_blank"
                rel="noopener noreferrer"
                className="brutal-button inline-flex min-h-11 items-center bg-primary px-4 font-bold text-black hover:bg-white"
              >
                GitHub
              </a>
              <a
                href="https://www.linkedin.com/in/aryan-mehta-050931382"
                target="_blank"
                rel="noopener noreferrer"
                className="brutal-button inline-flex min-h-11 items-center bg-primary px-4 font-bold text-black hover:bg-white"
              >
                LinkedIn
              </a>
            </div>
          </div>
        </div>

        <div className="mt-12 border-t-2 border-white/30 pt-6 text-sm text-white/65">
          © {new Date().getFullYear()} ResumeAI. Designed &amp; Developed by Aryan Mehta.
        </div>
      </div>
    </footer>
  )
}
