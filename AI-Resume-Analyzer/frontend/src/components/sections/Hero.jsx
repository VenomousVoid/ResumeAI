function ResumeScanArt() {
  return (
    <div className="scan-art w-full max-w-[180px] sm:max-w-[280px] lg:max-w-[360px]">
      <svg
        width="100%"
        viewBox="0 0 64 72"
        shapeRendering="crispEdges"
        role="img"
        aria-label="Pixel-art resume being scanned"
      >
        <path fill="#0d0d0d" d="M6 2h42v2h2v2h2v2h2v2h2v2h2v60H6z" />
        <path fill="#fff" d="M8 4h38v10h10v54H8z" />
        <path fill="#00e599" d="M48 6h2v2h2v2h2v2h-6z" />
        <path fill="#0d0d0d" d="M13 10h18v4H13zM13 24h14v2H13zM13 40h16v2H13zM13 54h12v2H13z" />
        <path fill="#999" d="M13 17h24v1H13zM13 29h36v1H13zM13 33h30v1H13zM13 45h38v1H13zM13 49h26v1H13zM13 59h34v1H13zM13 63h22v1H13z" />
        <rect className="scan-line" x="2" y="18" width="60" height="3" fill="#00e599" />
      </svg>
    </div>
  )
}

export default function Hero() {
  return (
    <section className="relative flex min-h-screen min-h-[100svh] flex-col justify-center px-5 pb-4 pt-24 sm:px-8 sm:pb-6 sm:pt-28 lg:px-[5%]">
      <div className="mx-auto grid w-full max-w-[1440px] flex-1 items-center gap-4 pb-2 pt-2 sm:gap-8 md:grid-cols-[minmax(0,1.2fr)_minmax(280px,0.8fr)] md:gap-12">
        <div className="max-w-[760px]">
          <h1 className="max-w-[18ch] text-balance text-[clamp(3rem,7vw,6.5rem)] font-bold leading-[0.94] tracking-[-0.045em] text-foreground">
            Make your resume clearer and more{' '}
            <span className="whitespace-nowrap">job-ready.</span>
          </h1>
          <p className="mt-7 max-w-[26em] text-lg leading-relaxed text-muted-foreground sm:text-xl lg:text-[1.4rem]">
            Upload a PDF for an ATS estimate and practical feedback on format,
            keywords, and missing skills.
          </p>
        </div>

        <div className="flex items-center justify-center py-4 md:justify-end">
          <ResumeScanArt />
        </div>
      </div>

      <a
        href="#upload"
        className="group mx-auto flex flex-col items-center gap-2 py-2 text-sm font-bold"
      >
        <span className="underline decoration-2 underline-offset-4">
          Scroll to begin
        </span>
        <svg
          aria-hidden="true"
          className="h-5 w-7 transition-transform group-hover:translate-y-1"
          viewBox="0 0 7 5"
          shapeRendering="crispEdges"
        >
          <path
            fill="currentColor"
            d="M0 0h1v1h1v1h1v1h1V2h1V1h1V0h1v2H6v1H5v1H4v1H3V4H2V3H1V2H0z"
          />
        </svg>
      </a>
    </section>
  )
}
