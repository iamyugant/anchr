import { useEffect, useRef, useState, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

import { useCountUp } from '@/components/app/motion'
import { cn } from '@/lib/utils'
import { formatBalance, usePrototype } from '@/prototype/PrototypeProvider'

export function StatusBar({ light }: { light?: boolean }) {
  return (
    <div aria-hidden className={cn('fake-status flex h-12 shrink-0 items-center justify-between px-8 pt-1 text-[15px] font-semibold', light ? 'text-white' : 'text-ink')}>
      <span>9:41</span>
      <span className="flex items-end gap-[3px]">
        {[5, 7, 9, 11].map((h) => <i key={h} className="w-[3px] rounded-sm bg-current" style={{ height: h }} />)}
        <i className="ml-1.5 h-[11px] w-[22px] rounded-[3px] border border-current p-px"><i className="block h-full w-[70%] rounded-[1px] bg-current" /></i>
      </span>
    </div>
  )
}

type ScreenProps = {
  title?: string
  back?: string | boolean
  action?: ReactNode
  footer?: ReactNode
  children: ReactNode
  /** Leave room for the tab bar. */
  tabbed?: boolean
  className?: string
}

export function Screen({ title, back, action, footer, children, tabbed, className }: ScreenProps) {
  const navigate = useNavigate()
  return (
    <div className="flex h-full flex-col">
      <StatusBar />
      {(back || action || title) && (
        <header className="flex h-14 shrink-0 items-center gap-2 px-4">
          {back && (
            <button type="button" aria-label="Go back" onClick={() => (typeof back === 'string' ? navigate(back) : navigate(-1))} className="press flex size-10 items-center justify-center rounded-full bg-surface">
              <ChevronLeft className="size-5" />
            </button>
          )}
          {title && <h1 className={cn('min-w-0 flex-1 truncate font-semibold', back ? 'text-center text-[17px]' : 'px-1 text-[28px] tracking-tight')}>{title}</h1>}
          {!title && <span className="flex-1" />}
          {action ?? (back ? <span className="size-10" /> : null)}
        </header>
      )}
      <main className={cn('no-scrollbar min-h-0 flex-1 overflow-y-auto overscroll-contain px-4', tabbed ? 'pb-28' : 'pb-6', className)}>{children}</main>
      {footer && <div className="shrink-0 px-4 pb-8 pt-3">{footer}</div>}
    </div>
  )
}

export function IconButton({ label, className, children, ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return (
    <button type="button" aria-label={label} className={cn('press flex size-10 shrink-0 items-center justify-center rounded-full bg-surface', className)} {...props}>
      {children}
    </button>
  )
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & { tone?: 'primary' | 'quiet' | 'danger' | 'light'; loading?: boolean }

export function Button({ tone = 'primary', loading, className, children, disabled, ...props }: ButtonProps) {
  return (
    <button
      type="button"
      disabled={disabled || loading}
      className={cn(
        'press flex h-14 w-full items-center justify-center gap-2 rounded-2xl text-[16px] font-semibold disabled:opacity-40',
        tone === 'primary' && 'bg-brand text-white active:bg-brand-deep',
        tone === 'quiet' && 'bg-sunken text-ink',
        tone === 'danger' && 'bg-surface text-neg',
        tone === 'light' && 'bg-white text-brand-deep',
        className,
      )}
      {...props}
    >
      {loading ? <span className="spin size-5 rounded-full border-2 border-current border-t-transparent" aria-label="Working" /> : children}
    </button>
  )
}

export function Group({ title, action, children, className }: { title?: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={cn('mt-5', className)}>
      {title && (
        <div className="mb-2 flex min-h-8 items-center justify-between px-1">
          <h2 className="text-[15px] font-semibold">{title}</h2>
          {action}
        </div>
      )}
      <div className="overflow-hidden rounded-3xl bg-surface">{children}</div>
    </section>
  )
}

type RowProps = {
  icon?: ReactNode
  label: ReactNode
  detail?: ReactNode
  value?: ReactNode
  onClick?: () => void
  tone?: 'danger'
  chevron?: boolean
}

export function Row({ icon, label, detail, value, onClick, tone, chevron }: RowProps) {
  const Tag = onClick ? 'button' : 'div'
  return (
    <Tag type={onClick ? 'button' : undefined} onClick={onClick} className={cn('flex min-h-16 w-full items-center gap-3 px-4 py-3 text-left', onClick && 'transition-colors duration-150 active:bg-sunken')}>
      {icon && <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-canvas text-brand">{icon}</span>}
      <span className="min-w-0 flex-1">
        <span className={cn('block truncate text-[15px] font-medium', tone === 'danger' && 'text-neg')}>{label}</span>
        {detail && <span className="block truncate text-[13px] text-ink-2">{detail}</span>}
      </span>
      {value && <span className="shrink-0 text-right text-[14px] text-ink-2">{value}</span>}
      {(chevron ?? (onClick && !value)) && <ChevronRight className="size-4 shrink-0 text-ink-2" />}
    </Tag>
  )
}

export function Field({ label, error, ...props }: InputHTMLAttributes<HTMLInputElement> & { label: string; error?: string }) {
  return (
    <label className="block">
      <span className="mb-1.5 block px-1 text-[13px] font-medium text-ink-2">{label}</span>
      <input className="h-14 w-full rounded-2xl border border-line bg-surface px-4 text-[17px] outline-none transition-colors focus:border-brand" {...props} />
      {error && <span role="alert" className="mt-1.5 block px-1 text-[13px] font-medium text-neg">{error}</span>}
    </label>
  )
}

export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: () => void; label: string }) {
  return (
    <button type="button" role="switch" aria-checked={checked} aria-label={label} onClick={onChange} className={cn('relative h-8 w-[52px] shrink-0 rounded-full transition-colors duration-200', checked ? 'bg-brand' : 'bg-sunken')}>
      <span className={cn('absolute left-1 top-1 size-6 rounded-full bg-white shadow transition-transform duration-200 ease-[var(--ease-out)]', checked && 'translate-x-5')} />
    </button>
  )
}

/** A segmented control whose highlight slides between options. */
export function Segmented<T extends string>({ options, value, onChange, label }: { options: readonly T[]; value: T; onChange: (v: T) => void; label: string }) {
  const index = options.indexOf(value)
  return (
    <div role="group" aria-label={label} className="relative flex rounded-full bg-sunken p-1">
      <span aria-hidden className="absolute inset-y-1 left-1 rounded-full bg-surface shadow-sm transition-transform duration-300 ease-[var(--ease-out)]" style={{ width: `calc((100% - 8px) / ${options.length})`, transform: `translateX(${index * 100}%)` }} />
      {options.map((o) => (
        <button key={o} type="button" aria-pressed={o === value} onClick={() => onChange(o)} className={cn('relative h-9 flex-1 rounded-full text-[13px] font-semibold transition-colors', o === value ? 'text-ink' : 'text-ink-2')}>
          {o}
        </button>
      ))}
    </div>
  )
}

export function EmptyState({ icon, title, description }: { icon: ReactNode; title: string; description: string }) {
  return (
    <div className="pop flex flex-col items-center px-8 py-16 text-center">
      <span className="mb-4 flex size-16 items-center justify-center rounded-full bg-surface text-brand">{icon}</span>
      <p className="text-[17px] font-semibold">{title}</p>
      <p className="mt-1.5 max-w-[260px] text-[14px] leading-relaxed text-ink-2">{description}</p>
    </div>
  )
}

/** Account balance with a count towards new values and a privacy blur. */
export function Balance({ value, className }: { value: number; className?: string }) {
  const { hideBalance } = usePrototype()
  const shown = useCountUp(value)
  return (
    <span className={cn('inline-block transition-[filter,opacity] duration-200', hideBalance && 'select-none opacity-70 blur-[10px]', className)}>
      <span aria-hidden={hideBalance}>{formatBalance(shown)}</span>
      {hideBalance && <span className="sr-only">Balance hidden</span>}
    </span>
  )
}

export function Avatar({ name, className }: { name: string; className?: string }) {
  const letters = name.replace(/[^A-Za-z ]/g, '').trim().split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase() || '#'
  return <span aria-hidden className={cn('flex size-10 shrink-0 items-center justify-center rounded-full bg-mint text-[13px] font-semibold text-brand-deep', className)}>{letters}</span>
}

const SHEET_MS = 320

/** Bottom sheet. Drag it down, flick it, press Escape or tap outside to close. */
export function Sheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  const [mounted, setMounted] = useState(open)
  const [shown, setShown] = useState(false)
  const panel = useRef<HTMLDivElement>(null)
  const drag = useRef<{ y: number; t: number } | null>(null)
  const host = useRef<HTMLSpanElement>(null)
  const [root, setRoot] = useState<Element | null>(null)

  if (open && !mounted) setMounted(true)
  const visible = open && shown

  useEffect(() => setRoot(host.current?.closest('.app') ?? null), [])

  useEffect(() => {
    if (!mounted || !root) return
    if (open) {
      const frame = requestAnimationFrame(() => requestAnimationFrame(() => setShown(true)))
      const last = document.activeElement as HTMLElement | null
      panel.current?.focus({ preventScroll: true })
      return () => {
        cancelAnimationFrame(frame)
        last?.focus?.({ preventScroll: true })
      }
    }
    const timer = setTimeout(() => {
      setShown(false)
      setMounted(false)
    }, SHEET_MS)
    return () => clearTimeout(timer)
  }, [open, mounted, root])

  const move = (dy: number) => {
    if (!panel.current) return
    panel.current.style.transition = 'none'
    panel.current.style.transform = `translateY(${dy > 0 ? dy : dy / 6}px)`
  }
  const release = (clientY: number) => {
    const start = drag.current
    drag.current = null
    if (!start || !panel.current) return
    const dy = clientY - start.y
    panel.current.style.transition = ''
    panel.current.style.transform = ''
    if (dy > 120 || dy / (performance.now() - start.t) > 0.11 * 4) onClose()
  }

  return (
    <span ref={host} className="contents">
      {mounted && root && createPortal(
        <div className="absolute inset-0 z-40" onKeyDown={(e) => e.key === 'Escape' && onClose()}>
          <div onClick={onClose} className={cn('absolute inset-0 bg-brand-night/40 transition-opacity duration-300', visible ? 'opacity-100' : 'opacity-0')} />
          <div ref={panel} role="dialog" aria-modal="true" aria-label={title} tabIndex={-1} className={cn('absolute inset-x-0 bottom-0 max-h-[86%] overflow-y-auto rounded-t-[32px] bg-canvas px-4 pb-8 outline-none transition-transform duration-[320ms] ease-[var(--ease-drawer)]', visible ? 'translate-y-0' : 'translate-y-full')}>
            <div
              className="-mx-4 cursor-grab touch-none px-4 pb-3 pt-3"
              onPointerDown={(e) => {
                drag.current = { y: e.clientY, t: performance.now() }
                e.currentTarget.setPointerCapture(e.pointerId)
              }}
              onPointerMove={(e) => drag.current && move(e.clientY - drag.current.y)}
              onPointerUp={(e) => release(e.clientY)}
              onPointerCancel={(e) => release(e.clientY)}
            >
              <div className="mx-auto h-1 w-10 rounded-full bg-line" />
            </div>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="px-1 text-[20px] font-semibold tracking-tight">{title}</h2>
              <IconButton label="Close" onClick={onClose}><X className="size-4" /></IconButton>
            </div>
            {children}
          </div>
        </div>,
        root,
      )}
    </span>
  )
}
