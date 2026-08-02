import { cn } from '@/lib/utils'

type PrimaryButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  fullWidth?: boolean
}

export function PrimaryButton({ fullWidth, className, children, ...props }: PrimaryButtonProps) {
  return (
    <button
      type="button"
      className={cn(
        'h-[60px] rounded-[100px] bg-[#0F766E] text-[16px] font-medium text-white transition-all active:scale-[0.98] active:bg-[#0D5D56] disabled:opacity-50',
        fullWidth && 'w-full',
        className,
      )}
      {...props}
    >
      {children}
    </button>
  )
}

export function SecondaryButton({ className, children, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      className={cn(
        'rounded-[12.5px] bg-[#f2f4f5] px-6 py-2 text-[14px] font-medium text-[#1f2022] transition-colors active:bg-[#e5e8ea]',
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
      className="flex w-full items-center gap-3 border-b border-[#f2f4f5] px-5 py-4 text-left transition-colors active:bg-[#f9fafb]"
    >
      {icon && <span className="flex size-6 shrink-0 items-center justify-center">{icon}</span>}
      <span className={cn('flex-1 text-[16px]', destructive ? 'text-red-500' : 'text-[#090a0a]')}>
        {label}
      </span>
      {value && <span className="text-[14px] text-[#979c9e]">{value}</span>}
    </button>
  )
}

export function SectionHeader({ title, action }: { title: string; action?: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between px-4 py-3">
      <h2 className="text-[18px] text-[#090a0a]">{title}</h2>
      {action}
    </div>
  )
}

export function EmptyState({ title, description }: { title: string; description: string }) {
  return (
    <div className="flex flex-col items-center justify-center px-8 py-16 text-center">
      <p className="text-[18px] font-medium text-[#090a0a]">{title}</p>
      <p className="mt-2 text-[14px] text-[#979c9e]">{description}</p>
    </div>
  )
}
