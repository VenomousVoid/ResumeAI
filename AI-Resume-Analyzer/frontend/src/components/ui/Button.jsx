const variants = {
  primary: 'border border-accent bg-accent text-slate-950 shadow-sm hover:border-green-700 hover:bg-green-700',
  secondary: 'border border-border bg-surface text-primary hover:bg-muted',
  ghost: 'text-muted-foreground hover:bg-muted hover:text-foreground',
}

const sizes = {
  sm: 'h-11 px-4 text-sm',
  md: 'h-11 px-5 text-sm',
  lg: 'h-12 px-6 text-base',
}

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  disabled = false,
  href,
  ...props
}) {
  const classes = [
    'inline-flex items-center justify-center gap-2 rounded-lg font-semibold',
    'transition-colors duration-200 motion-reduce:transition-none',
    'active:translate-y-px disabled:cursor-not-allowed disabled:opacity-50',
    variants[variant],
    sizes[size],
    className,
  ].join(' ')

  if (href) {
    return (
      <a href={href} className={classes} {...props}>
        {children}
      </a>
    )
  }

  return (
    <button
      type="button"
      disabled={disabled}
      className={classes}
      {...props}
    >
      {children}
    </button>
  )
}
