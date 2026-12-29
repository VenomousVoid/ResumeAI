const layouts = [
  'lg:col-span-7',
  'lg:col-span-5',
  'lg:col-span-5',
  'lg:col-span-7',
]

const colors = [
  'bg-primary text-black',
  'bg-surface text-foreground',
  'bg-[#fbbf24] text-black',
  'bg-black text-white',
]

export default function FeatureCard({ icon, title, description, index = 0 }) {
  const cardIndex = index % layouts.length

  return (
    <article
      className={`brutal-panel flex min-h-56 flex-col justify-between gap-8 p-6 sm:p-8 ${layouts[cardIndex]} ${colors[cardIndex]}`}
    >
      <div className="flex items-start justify-between gap-5">
        <h3 className="max-w-[18ch] font-display text-2xl font-bold leading-tight tracking-tight sm:text-3xl">
          {title}
        </h3>
        <span aria-hidden="true" className="shrink-0 [&_svg]:h-8 [&_svg]:w-8">
          {icon}
        </span>
      </div>
      <p className="max-w-[58ch] text-pretty text-base leading-relaxed text-current/80 sm:text-lg">
        {description}
      </p>
    </article>
  )
}
