import { useEffect, useRef, useState, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { ArrowLeft, ChevronLeft, ChevronRight, X } from 'lucide-react'

import { useCountUp, usePageActive } from '@/components/app/motion'
import { useBack } from '@/lib/back'
import { haptic } from '@/lib/haptics'
import { isAndroid } from '@/lib/platform'
import { project, rubberband, spring, tracker } from '@/lib/spring'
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

/** A chevron on Apple devices, an arrow on Android, as each system draws its own. */
export function BackButton({ onClick, label = 'Go back' }: { onClick: () => void; label?: string }) {
  const Icon = isAndroid ? ArrowLeft : ChevronLeft
  return (
    <button type="button" aria-label={label} onClick={onClick} className="press hit flex size-10 shrink-0 items-center justify-center rounded-full bg-surface">
      <Icon className="size-5" />
    </button>
  )
}

export function Screen({ title, back, action, footer, children, tabbed, className }: ScreenProps) {
  const goBack = useBack(typeof back === 'string' ? back : undefined)
  const active = usePageActive()
  const root = useRef<HTMLDivElement>(null)

  // Tabs and browser history name the screen you are on.
  useEffect(() => {
    if (active) document.title = title ? `${title} | anchr` : 'anchr'
  }, [active, title])

  const large = !!title && !back
  const bar = !!(back || title || action)

  return (
    <div ref={root} className="screen relative flex h-full flex-col" data-bar={bar} data-large={large}>
      <div className="bar absolute inset-x-0 top-0 z-20">
        <StatusBar />
        {bar && (
          <header className="flex h-14 items-center gap-2 px-4">
            {back && (
              <BackButton onClick={() => goBack()} />
            )}
            {large ? (
              <>
                <span className="size-10" />
                <p aria-hidden className="small-title min-w-0 flex-1 truncate text-center text-[17px] font-semibold">{title}</p>
              </>
            ) : (
              <h1 className="min-w-0 flex-1 truncate text-center text-[17px] font-semibold">{title}</h1>
            )}
            {action ?? <span className="size-10" />}
          </header>
        )}
      </div>
      <main
        onScroll={(e) => root.current?.toggleAttribute('data-scrolled', e.currentTarget.scrollTop > (large ? 36 : 4))}
        className={cn('screen-main no-scrollbar min-h-0 flex-1 overflow-y-auto overscroll-contain px-4', tabbed ? 'pb-[calc(7rem+env(safe-area-inset-bottom))]' : 'pb-[max(1.5rem,env(safe-area-inset-bottom))]', className)}
      >
        {large && <h1 className="large-title px-1 pb-3">{title}</h1>}
        {children}
      </main>
      {footer && <div className="shrink-0 px-4 pb-[max(2rem,env(safe-area-inset-bottom))] pt-3">{footer}</div>}
    </div>
  )
}

export function IconButton({ label, className, children, ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return (
    <button type="button" aria-label={label} className={cn('press hit flex size-10 shrink-0 items-center justify-center rounded-full bg-surface', className)} {...props}>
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

/** Beside a grey button: what it is still waiting for. */
export function Needed({ items }: { items: (string | false)[] }) {
  const missing = items.filter(Boolean)
  return <p aria-live="polite" className="mb-2 min-h-5 text-center text-[13px] text-ink-2">{missing.length ? `Still needed: ${missing.join(', ')}` : ''}</p>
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
      <input
        enterKeyHint="done"
        onKeyDown={(e) => e.key === 'Enter' && !e.currentTarget.form && e.currentTarget.blur()}
        className="h-14 w-full rounded-2xl border border-line bg-surface px-4 text-[17px] outline-none transition-colors focus:border-brand"
        {...props}
      />
      {error && <span role="alert" className="mt-1.5 block px-1 text-[13px] font-medium text-neg">{error}</span>}
    </label>
  )
}

const nativeSwitch = typeof HTMLInputElement !== 'undefined' && 'switch' in HTMLInputElement.prototype

export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: () => void; label: string }) {
  return (
    <input
      type="checkbox"
      role="switch"
      aria-label={label}
      checked={checked}
      onChange={() => {
        haptic()
        onChange()
      }}
      className={nativeSwitch ? 'native-switch' : 'drawn-switch'}
      {...(nativeSwitch ? { switch: '' } : {})}
    />
  )
}

/** A segmented control whose highlight slides between options. */
export function Segmented<T extends string>({ options, value, onChange, label }: { options: readonly T[]; value: T; onChange: (v: T) => void; label: string }) {
  const index = options.indexOf(value)
  return (
    <div role="group" aria-label={label} className="relative flex rounded-full bg-sunken p-1">
      <span aria-hidden className="absolute inset-y-1 left-1 rounded-full bg-surface shadow-sm transition-transform duration-300 ease-[var(--ease-out)]" style={{ width: `calc((100% - 8px) / ${options.length})`, transform: `translateX(${index * 100}%)` }} />
      {options.map((o) => (
        <button key={o} type="button" aria-pressed={o === value} onClick={() => onChange(o)} className={cn('hit hit-y relative h-9 flex-1 rounded-full text-[13px] font-semibold transition-colors', o === value ? 'text-ink' : 'text-ink-2')}>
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

/**
 * Bottom sheet on a native <dialog>. It follows the finger, can be caught mid-flight,
 * and lands where the flick was heading.
 */
export function Sheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  const [mounted, setMounted] = useState(open)
  const [root, setRoot] = useState<Element | null>(null)
  const host = useRef<HTMLSpanElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const scrim = useRef<HTMLDivElement>(null)
  const motion = useRef({ y: 0, velocity: 0, stop: () => {} })
  const drag = useRef<{ start: number; from: number; ratio: number; track: ReturnType<typeof tracker> } | null>(null)

  if (open && !mounted) setMounted(true)

  useEffect(() => setRoot(host.current?.closest('.app') ?? null), [])

  const place = (y: number, velocity = 0) => {
    const el = panel.current
    if (!el || !scrim.current) return
    motion.current.y = y
    motion.current.velocity = velocity
    el.style.transform = `translateY(${y}px)`
    scrim.current.style.opacity = String(Math.min(1, Math.max(0, 1 - y / el.offsetHeight)))
  }
  const animate = (to: number, damping = 1, onRest?: () => void) => {
    motion.current.stop()
    motion.current.stop = spring({ from: motion.current.y, to, velocity: motion.current.velocity, damping, response: 0.32, onUpdate: place, onRest })
  }

  // Open the dialog once, and hand focus back when it goes.
  useEffect(() => {
    const el = dialog.current
    const app = el?.closest('.app')
    if (!mounted || !el || !app) return
    const last = document.activeElement as HTMLElement | null
    const others: HTMLElement[] = []
    const running = motion.current
    // On a phone use the browser's modal layer. Inside the desktop mock that would
    // escape the frame, so keep it in place and make the rest inert instead.
    if (app.classList.contains('device')) el.showModal()
    else {
      el.show()
      for (const child of app.children) {
        if (child !== el && child instanceof HTMLElement && !child.inert && child.getAttribute('role') !== 'status') {
          child.inert = true
          others.push(child)
        }
      }
    }
    place((panel.current?.offsetHeight ?? 600) + 8)
    panel.current?.focus({ preventScroll: true })
    return () => {
      running.stop()
      others.forEach((o) => (o.inert = false))
      el.close()
      last?.focus?.({ preventScroll: true })
    }
  }, [mounted, root])

  useEffect(() => {
    if (!mounted || !root || !panel.current) return
    if (open) animate(0)
    else animate(panel.current.offsetHeight + 8, 1, () => setMounted(false))
    // animate only reads refs.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, mounted, root])

  const release = () => {
    const d = drag.current
    drag.current = null
    if (!d || !panel.current) return
    const velocity = d.track.velocity() * d.ratio
    motion.current.velocity = velocity
    if (motion.current.y + project(velocity) > panel.current.offsetHeight * 0.35) onClose()
    else animate(0, velocity ? 0.8 : 1)
  }

  return (
    <span ref={host} className="contents">
      {mounted && root && createPortal(
        <dialog
          ref={dialog}
          aria-label={title}
          className="sheet-dialog"
          onCancel={(e) => {
            e.preventDefault()
            onClose()
          }}
          onKeyDown={(e) => e.key === 'Escape' && onClose()}
          // Android's back can shut a dialog outright; keep our state in step.
          onClose={(e) => open && !e.currentTarget.open && onClose()}
        >
          <div ref={scrim} onClick={onClose} className="absolute inset-0 bg-brand-night/40 opacity-0" />
          <div ref={panel} tabIndex={-1} style={{ transform: 'translateY(100%)' }} className="sheet-panel absolute inset-x-0 bottom-0 max-h-[86%] overflow-y-auto overscroll-contain rounded-t-[32px] bg-canvas px-4 pb-[max(2rem,env(safe-area-inset-bottom))] outline-none after:absolute after:inset-x-0 after:top-full after:h-24 after:bg-canvas">
            <div
              className="-mx-4 cursor-grab touch-none px-4 pb-3 pt-3"
              onPointerDown={(e) => {
                const el = panel.current
                if (drag.current || !el) return
                motion.current.stop()
                e.currentTarget.setPointerCapture(e.pointerId)
                // The mock phone is scaled, so convert screen pixels to layout pixels.
                const ratio = el.offsetHeight / el.getBoundingClientRect().height
                drag.current = { start: e.clientY, from: motion.current.y, ratio, track: tracker() }
                drag.current.track.add(e.clientY)
              }}
              onPointerMove={(e) => {
                const d = drag.current
                if (!d || !panel.current) return
                d.track.add(e.clientY)
                const y = d.from + (e.clientY - d.start) * d.ratio
                place(y < 0 ? rubberband(y, panel.current.offsetHeight) : y)
              }}
              onPointerUp={release}
              onPointerCancel={release}
            >
              <div className="mx-auto h-1 w-10 rounded-full bg-ink-2/30" />
            </div>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="px-1 text-[20px] font-semibold tracking-tight">{title}</h2>
              <IconButton label="Close" onClick={onClose}><X className="size-4" /></IconButton>
            </div>
            {children}
          </div>
        </dialog>,
        root,
      )}
    </span>
  )
}
