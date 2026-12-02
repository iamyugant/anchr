import horizontalReversed from '@/assets/brand/anchr-horizontal-reversed.svg'
import { cn } from '@/lib/utils'

const sizes = {
  sm: { container: 'size-8 rounded-lg', icon: 'size-5' },
  md: { container: 'size-20 rounded-2xl', icon: 'size-12' },
  lg: { container: 'size-[88px] rounded-[22px]', icon: 'size-14' },
  xl: { container: 'size-[118px] rounded-[28px]', icon: 'size-[76px]' },
} as const

type AnchorLogoProps = {
  size?: keyof typeof sizes
  variant?: 'light' | 'dark' | 'brand'
  showContainer?: boolean
  className?: string
}

/**
 * The Anchr mark: a coin where an anchor's ring would be. Geometry is generated from the brand kit
 * (brand/work/kit.py), so keep the paths in sync with brand/logo. The body takes currentColor and the
 * coin takes --anchr-coin, so each variant can colour them independently.
 */
export function AnchorIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="36 16 184 218"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path d="M162 52A34 34 0 1 1 94 52A34 34 0 1 1 162 52Z" style={{ fill: 'var(--anchr-coin, currentColor)' }} />
      <g fill="currentColor">
        <path d="M116 80H140V218H116Z" />
        <path d="M104 100H152A12 12 0 0 1 164 112V112A12 12 0 0 1 152 124H104A12 12 0 0 1 92 112V112A12 12 0 0 1 104 100Z" />
        <path d="M209.14 169.74A84 84 0 0 1 46.86 169.74L70.04 163.53A60 60 0 0 0 185.96 163.53L209.14 169.74Z" />
        <path d="M217.25 171.91L208.79 138.59L177.84 161.36Z" />
        <path d="M38.75 171.91L47.21 138.59L78.16 161.36Z" />
      </g>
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
    // on a fir surface (the splash screen)
    light: {
      container: 'bg-paper/10 backdrop-blur',
      icon: 'text-bone [--anchr-coin:rgb(var(--c-celadon))]',
    },
    // on a paper surface
    dark: {
      container: 'bg-bone-soft',
      icon: 'text-fir [--anchr-coin:rgb(var(--c-fjord))]',
    },
    brand: {
      container: 'bg-fir shadow-[0_8px_24px_rgba(23,53,58,0.35)]',
      icon: 'text-bone [--anchr-coin:rgb(var(--c-celadon))]',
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

/** Horizontal logo for dark surfaces: the outlined wordmark from the brand kit, never retyped in a font. */
export function AnchorWordmark({ className }: { className?: string }) {
  return <img src={horizontalReversed} alt="anchr" className={cn('h-10 w-auto', className)} />
}
