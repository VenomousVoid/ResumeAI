const items = [
  'ATS score',
  'Overall feedback',
  'Formatting',
  'Keywords',
  'Missing skills',
]

export default function FeatureTicker() {
  const tickerText = `${items.join(' + ')} +`

  return (
    <div
      aria-hidden="true"
      className="overflow-hidden border-y-[3px] border-ink bg-black py-3 text-primary"
    >
      <div className="ticker-track flex w-max whitespace-nowrap font-display text-xl font-bold sm:text-2xl">
        <span className="pr-8">{tickerText}&nbsp;&nbsp;{tickerText}&nbsp;&nbsp;</span>
        <span className="pr-8">{tickerText}&nbsp;&nbsp;{tickerText}&nbsp;&nbsp;</span>
      </div>
    </div>
  )
}
