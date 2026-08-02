import { cn } from '@/lib/utils'

const sizes = {
  sm: { container: 'size-8 rounded-lg', icon: 'size-4' },
  md: { container: 'size-20 rounded-2xl', icon: 'size-10' },
  lg: { container: 'size-[88px] rounded-[22px]', icon: 'size-12' },
  xl: { container: 'size-[118px] rounded-[28px]', icon: 'size-16' },
} as const

type AnchorLogoProps = {
  size?: keyof typeof sizes
  variant?: 'light' | 'dark' | 'brand'
  showContainer?: boolean
  className?: string
}

export function AnchorIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <circle cx="24" cy="12" r="6.5" stroke="currentColor" strokeWidth="3" />
      <path d="M24 18.5V31" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      <path d="M12 27.5H36" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      <path
        d="M11 39C16.5 32.5 31.5 32.5 37 39"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="24" cy="35" r="2.5" fill="currentColor" />
    </svg>
  )
}

export function AnchorLogo({
  size = 'md',
  variant = 'brand',
  showContainer = true,
  className,
}: AnchorLogoProps) {
  const { container, icon } = sizes[size]

  const palette = {
    light: {
      container: 'bg-white/15 text-white backdrop-blur',
      icon: 'text-white',
    },
    dark: {
      container: 'bg-[#f2f4f5] text-[#0F766E]',
      icon: 'text-[#0F766E]',
    },
    brand: {
      container: 'bg-[#0F766E] text-white shadow-[0_8px_24px_rgba(44,72,255,0.35)]',
      icon: 'text-white',
    },
  }[variant]

  const iconEl = <AnchorIcon className={cn(icon, palette.icon, !showContainer && className)} />

  if (!showContainer) return iconEl

  return (
    <div
      className={cn(
        'flex items-center justify-center',
        container,
        palette.container,
        className,
      )}
    >
      {iconEl}
    </div>
  )
}

export function AnchorWordmark({ className }: { className?: string }) {
  return (
    <div className={cn('flex items-center gap-2.5', className)}>
      <AnchorLogo size="sm" variant="brand" />
      <span className="text-lg font-semibold tracking-tight text-white">anchr</span>
    </div>
  )
}
