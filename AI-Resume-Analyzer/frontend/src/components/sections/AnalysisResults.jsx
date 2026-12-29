import Button from '../ui/Button'

function SuggestionList({ title, items, tone }) {
  const suggestions = Array.isArray(items)
    ? items.filter((item) => typeof item === 'string' && item.trim())
    : []

  return (
    <article className={`brutal-panel min-w-0 p-5 sm:p-7 ${tone}`}>
      <h3 className="font-display text-2xl font-bold leading-tight sm:text-[1.7rem]">
        {title}
      </h3>
      {suggestions.length > 0 ? (
        <ul className="mt-5 list-disc pl-6 marker:text-current">
          {suggestions.map((item, index) => {
            return (
              <li
                key={`${index}-${item}`}
                className="break-words border-t border-current/20 py-3 leading-relaxed"
              >
                {item}
              </li>
            )
          })}
        </ul>
      ) : (
        <p className="mt-5 border-t-2 border-current/20 pt-4 leading-relaxed">
          No suggestions returned for this section.
        </p>
      )}
    </article>
  )
}

export default function AnalysisResults({ data, onReset }) {
  if (!data) return null

  const fileName = data.fileName ?? 'resume.pdf'
  const hasAtsScore = Number.isFinite(data.atsScore)
  const atsScore = hasAtsScore ? data.atsScore : null
  const feedback = data.feedback ?? ''
  const formattingSuggestions = data.formattingSuggestions ?? []
  const keywordImprovements = data.keywordImprovements ?? []
  const missingSkills = data.missingSkills ?? []

  return (
    <section
      aria-labelledby="analysis-results-title"
      className="w-full scroll-mt-8 space-y-7"
    >
      <div className="flex flex-col gap-4 border-b-[3px] border-ink pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.12em] text-muted-foreground">
            Resume check complete
          </p>
          <h2
            id="analysis-results-title"
            className="mt-2 font-display text-4xl font-bold tracking-tight sm:text-5xl"
          >
            Your report
          </h2>
        </div>
        <p className="max-w-full break-all text-sm font-semibold sm:text-right">
          Results for <span className="font-normal">{fileName}</span>
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div
          role="group"
          className="brutal-panel flex min-w-0 min-h-64 flex-col items-center justify-center bg-[#fbbf24] p-6 text-center text-black sm:min-h-72 lg:col-span-4"
          aria-label={
            hasAtsScore
              ? `Estimated ATS score: ${atsScore} out of 100`
              : 'Estimated ATS score unavailable'
          }
        >
          <h3 className="font-display text-xl font-bold sm:text-2xl">
            Estimated ATS score
          </h3>
          <p className="mt-2 font-display text-[clamp(6rem,14vw,8rem)] font-bold leading-none tracking-[-0.06em] tabular-nums">
            {hasAtsScore ? atsScore : '—'}
          </p>
          <p className="mt-1 font-bold">
            {hasAtsScore ? 'out of 100' : 'score unavailable'}
          </p>
        </div>

        <div className="brutal-panel flex min-w-0 flex-col justify-center bg-surface p-6 sm:p-8 lg:col-span-8">
          <h3 className="font-display text-3xl font-bold sm:text-4xl">
            Overall feedback
          </h3>
          <blockquote className="mt-5 max-w-[65ch] break-words text-lg leading-relaxed sm:text-xl">
            {feedback || 'No overall feedback was returned.'}
          </blockquote>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <SuggestionList
          title="Formatting suggestions"
          items={formattingSuggestions}
          tone="bg-surface text-foreground"
        />
        <SuggestionList
          title="Keyword improvements"
          items={keywordImprovements}
          tone="bg-primary text-black"
        />
        <SuggestionList
          title="Missing skills"
          items={missingSkills}
          tone="bg-[#fbbf24] text-black"
        />
      </div>

      <Button onClick={onReset}>Check another resume</Button>
    </section>
  )
}
