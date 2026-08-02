import { ChevronLeft } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

import { cn } from '@/lib/utils'

type NavHeaderProps = {
  title?: string
  backTo?: string | -1
  rightAction?: React.ReactNode
  className?: string
  onBack?: () => void
}

export function NavHeader({ title, backTo = -1, rightAction, className, onBack }: NavHeaderProps) {
  const navigate = useNavigate()

  const handleBack = () => {
    if (onBack) {
      onBack()
      return
    }
    if (typeof backTo === 'string') navigate(backTo)
    else navigate(-1)
  }

  return (
    <header
      className={cn(
        'relative z-10 grid h-12 shrink-0 grid-cols-[44px_1fr_44px] items-center border-b border-[#f2f4f5] bg-white px-1',
        className,
      )}
    >
      <button
        type="button"
        aria-label="Go back"
        onClick={handleBack}
        className="flex size-10 items-center justify-center rounded-full text-[#1C1917] transition-colors active:bg-[#F5F5F4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]"
      >
        <ChevronLeft className="size-6" strokeWidth={2} />
      </button>
      {title ? (
        <h1 className="truncate text-center text-[16px] font-medium">{title}</h1>
      ) : (
        <span />
      )}
      <div className="flex justify-end">{rightAction ?? <span className="size-10" />}</div>
    </header>
  )
}

export function OnboardingHeader({ step, total }: { step: number; total: number }) {
  return (
    <div className="shrink-0 px-6 pt-2">
      <div className="flex gap-1.5">
        {Array.from({ length: total }).map((_, i) => (
          <div
            key={i}
            className={cn(
              'h-1 flex-1 rounded-full transition-all duration-300',
              i <= step ? 'bg-[#0F766E]' : 'bg-[#e5e8ea]',
            )}
          />
        ))}
      </div>
    </div>
  )
}
