export default function SectionHeading({
  eyebrow,
  title,
  description,
  className = '',
}) {
  return (
    <div className={`mx-auto max-w-2xl space-y-3 ${className}`}>
      {eyebrow && (
        <p className="text-sm font-semibold uppercase tracking-wide text-secondary">
          {eyebrow}
        </p>
      )}
      <h2 className="text-3xl font-semibold tracking-tight text-foreground md:text-4xl">
        {title}
      </h2>
      {description && (
        <p className="text-base leading-relaxed text-muted-foreground md:text-lg">
          {description}
        </p>
      )}
    </div>
  )
}
