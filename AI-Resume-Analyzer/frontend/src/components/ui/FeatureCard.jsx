export default function FeatureCard({ icon, title, description }) {
  return (
    <article
      className={[
        'flex h-full flex-col rounded-xl border border-border bg-surface p-5 shadow-sm sm:p-6',
        'transition-colors duration-200 hover:border-secondary/50',
      ].join(' ')}
    >
      <div
        aria-hidden="true"
        className="mb-5 flex h-11 w-11 items-center justify-center rounded-lg bg-muted text-primary"
      >
        {icon}
      </div>
      <h3 className="mb-2 text-lg font-semibold text-foreground">{title}</h3>
      <p className="text-base leading-relaxed text-muted-foreground">{description}</p>
    </article>
  )
}
