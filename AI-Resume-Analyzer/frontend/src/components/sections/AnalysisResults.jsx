function ScoreRing({ score }) {
  const percentage = score ?? 0;
  const radius = 50;
  const strokeWidth = 7;
  const normalizedRadius = radius - strokeWidth / 2;
  const circumference = normalizedRadius * 2 * Math.PI;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  let textClass = "text-destructive";
  let strokeColor = "var(--color-destructive)";

  if (percentage >= 80) {
    textClass = "text-success";
    strokeColor = "var(--color-success)";
  } else if (percentage >= 60) {
    textClass = "text-warning";
    strokeColor = "var(--color-warning)";
  }

  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-border bg-surface p-6 shadow-sm lg:min-h-[220px]">
      <p className="mb-4 text-sm font-semibold text-muted-foreground">
        Estimated ATS score
      </p>

      <div className="relative flex h-32 w-32 items-center justify-center">
        <svg className="-rotate-90" viewBox="0 0 100 100" aria-hidden="true">
          <circle
            strokeWidth={strokeWidth}
            stroke="var(--color-muted)"
            fill="transparent"
            r={normalizedRadius}
            cx={radius}
            cy={radius}
          />
          <circle
            stroke={strokeColor}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference + ' ' + circumference}
            style={{ strokeDashoffset, transition: 'stroke-dashoffset 1.2s ease' }}
            strokeLinecap="round"
            fill="transparent"
            r={normalizedRadius}
            cx={radius}
            cy={radius}
          />
        </svg>

        <div className="absolute flex flex-col items-center justify-center">
          <span className={`text-4xl font-semibold tabular-nums ${textClass}`}>
            {percentage}
          </span>
          <span className="mt-0.5 text-xs text-muted-foreground">
            out of 100
          </span>
        </div>
      </div>
    </div>
  );
}

function ListBlock({ title, items, accent = "violet" }) {
  const accentConfig = {
    violet: {
      dot: "bg-primary",
      border: "hover:border-primary/30",
      iconColor: "text-primary bg-muted",
      svg: (
        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
        </svg>
      )
    },
    cyan: {
      dot: "bg-secondary",
      border: "hover:border-secondary/30",
      iconColor: "text-secondary bg-green-950",
      svg: (
        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
      )
    },
    amber: {
      dot: "bg-accent",
      border: "hover:border-accent/30",
      iconColor: "text-success bg-green-950",
      svg: (
        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
        </svg>
      )
    }
  }[accent];

  return (
    <div className={`h-full rounded-xl border border-border bg-surface p-5 shadow-sm transition-colors duration-200 sm:p-6 ${accentConfig.border}`}>
      <div className="mb-5 flex items-center gap-3">
        <div aria-hidden="true" className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${accentConfig.iconColor}`}>
          {accentConfig.svg}
        </div>
        <h3 className="text-lg font-semibold text-foreground">{title}</h3>
      </div>
      
      {items.length === 0 ? (
        <div className="rounded-lg border border-border bg-background px-4 py-6 text-center">
          <p className="text-base text-muted-foreground">No suggestions available in this category.</p>
        </div>
      ) : (
        <ul className="space-y-3">
          {items.map((item, i) => (
            <li
              key={i}
              className="flex gap-3 rounded-lg border border-border bg-surface px-4 py-3.5 text-base leading-relaxed text-foreground transition-colors hover:bg-background"
            >
              <span aria-hidden="true" className={`mt-2.5 h-2 w-2 shrink-0 rounded-full ${accentConfig.dot}`} />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function AnalysisResults({ data }) {
  if (!data) return null;

  const fileName = data.fileName ?? "resume.pdf";
  const atsScore = data.atsScore ?? 0;
  const feedback = data.feedback ?? "";
  const formattingSuggestions = data.formattingSuggestions ?? [];
  const keywordImprovements = data.keywordImprovements ?? [];
  const missingSkills = data.missingSkills ?? [];

  return (
    <section
      aria-labelledby="analysis-results-title"
      className="w-full space-y-6"
    >
      <h2 id="analysis-results-title" className="sr-only">
        Resume analysis results
      </h2>
      <div className="text-center">
        <p className="inline-flex max-w-full items-center gap-2 rounded-full border border-border bg-surface px-4 py-2 text-sm text-muted-foreground">
          <span aria-hidden="true" className="h-2 w-2 shrink-0 rounded-full bg-accent" />
          <span className="truncate">
            Results for <span className="font-medium text-foreground">{fileName}</span>
          </span>
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(240px,280px)_1fr]">
        <ScoreRing score={atsScore} />
        <div className="flex flex-col justify-center rounded-xl border border-border bg-surface p-5 shadow-sm sm:p-6">
          <h3 className="mb-4 flex items-center gap-2 text-lg font-semibold text-foreground">
            <svg className="h-5 w-5 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
            </svg>
            Overall Feedback
          </h3>
          <blockquote className="rounded-lg border border-border bg-background p-4 text-base leading-relaxed text-foreground">
            {feedback || 'No feedback returned.'}
          </blockquote>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <ListBlock title="Formatting suggestions" items={formattingSuggestions} />
        <ListBlock
          title="Keyword improvements"
          items={keywordImprovements}
          accent="cyan"
        />
        <ListBlock title="Missing skills" items={missingSkills} accent="amber" />
      </div>
    </section>
  );
}
