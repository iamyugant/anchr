import type { ReactNode } from 'react'

import { cn } from '@/lib/utils'

type PrimaryButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  fullWidth?: boolean
  loading?: boolean
}

export function PrimaryButton({
  fullWidth,
  loading,
  className,
  children,
  disabled,
  ...props
}: PrimaryButtonProps) {
  return (
    <button
      type="button"
      disabled={disabled || loading}
      className={cn(
        'h-[60px] rounded-[100px] bg-[#0F766E] text-[16px] font-medium text-white transition-all',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] focus-visible:ring-offset-2',
        'active:scale-[0.98] active:bg-[#0D5D56] disabled:opacity-50',
        fullWidth && 'w-full',
        className,
      )}
      {...props}
    >
      {loading ? (
        <span className="inline-flex items-center gap-2">
          <span className="size-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
          Processing…
        </span>
      ) : (
        children
      )}
    </button>
  )
}

export function SecondaryButton({ className, children, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      className={cn(
        'rounded-[12.5px] bg-[#F5F5F4] px-6 py-2 text-[14px] font-medium text-[#1C1917] transition-colors',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] focus-visible:ring-offset-2',
        'active:bg-[#E7E5E4]',
        className,
      )}
      {...props}
    >
      {children}
    </button>
  )
}

export function ListRow({
  label,
  value,
  onClick,
  destructive,
  icon,
}: {
  label: string
  value?: string
  onClick?: () => void
  destructive?: boolean
  icon?: React.ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'flex w-full items-center gap-3 border-b border-[#F5F5F4] px-5 py-4 text-left transition-colors',
        'focus-visible:bg-[#FAFAF9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0F766E]',
        'active:bg-[#FAFAF9]',
      )}
    >
      {icon && <span className="flex size-6 shrink-0 items-center justify-center">{icon}</span>}
      <span className={cn('flex-1 text-[16px]', destructive ? 'text-red-500' : 'text-[#1C1917]')}>
        {label}
      </span>
      {value && <span className="text-[14px] text-[#78716C]">{value}</span>}
    </button>
  )
}

export function SectionHeader({ title, action }: { title: string; action?: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between px-4 py-3">
      <h2 className="text-[18px] text-[#1C1917]">{title}</h2>
      {action}
    </div>
  )
}

export function EmptyState({
  title,
  description,
  icon,
}: {
  title: string
  description: string
  icon?: ReactNode
}) {
  return (
    <div className="flex flex-col items-center justify-center px-8 py-16 text-center">
      {icon && (
        <div className="mb-4 flex size-14 items-center justify-center rounded-full bg-[#F0FDFA] text-[#0F766E]">
          {icon}
        </div>
      )}
      <p className="text-[18px] font-medium text-[#1C1917]">{title}</p>
      <p className="mt-2 max-w-[260px] text-[14px] leading-relaxed text-[#78716C]">{description}</p>
    </div>
  )
}
