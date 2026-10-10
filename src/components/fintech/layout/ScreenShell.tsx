import type { ReactNode } from 'react'

import { StatusBar } from '@/components/fintech/BottomNavigation'
import { cn } from '@/lib/utils'

type ScreenShellProps = {
  children: ReactNode
  className?: string
  contentClassName?: string
  footer?: ReactNode
  header?: ReactNode
  hideStatusBar?: boolean
  onClick?: () => void
  /** fixed = header/footer pinned, body scrolls; scroll = whole page scrolls; centered = flex center (success states) */
  variant?: 'fixed' | 'scroll' | 'centered'
}

export function ScreenShell({
  children,
  className,
  contentClassName,
  footer,
  header,
  hideStatusBar = false,
  onClick,
  variant = 'scroll',
}: ScreenShellProps) {
  return (
    <div
      onClick={onClick}
      className={cn(
        'flex h-full min-h-0 w-full flex-col bg-white font-[Inter,sans-serif] text-[#090a0a]',
        variant === 'centered' && 'items-center justify-center',
        className,
      )}
    >
      {!hideStatusBar && <StatusBar />}
      {header}
      <main
        className={cn(
          'min-h-0 flex-1',
          variant === 'scroll' && 'overflow-y-auto overscroll-contain',
          variant === 'fixed' && 'flex flex-col overflow-hidden',
          variant === 'centered' && 'flex flex-col items-center justify-center px-8',
          contentClassName,
        )}
      >
        {children}
      </main>
      {footer && <div className="shrink-0">{footer}</div>}
    </div>
  )
}

export function ScreenFooter({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        'shrink-0 border-t border-[#f2f4f5] bg-white px-6 pb-8 pt-4',
        className,
      )}
    >
      {children}
    </div>
  )
}

export function ScreenBody({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn('flex flex-1 flex-col overflow-y-auto overscroll-contain', className)}>
      {children}
    </div>
  )
}
