import { categoryOf, dayLabel, signedAmount } from '@/lib/money'
import { useEffect, useRef, useState } from 'react'
import { ArrowRight, Check, Delete, Share } from 'lucide-react'

import { Button, Row, Sheet } from '@/components/app/ui'
import { useBackState } from '@/lib/back'
import { share } from '@/lib/share'
import { useToast } from '@/prototype/ToastProvider'
import { haptic } from '@/lib/haptics'
import { rubberband, spring, tracker } from '@/lib/spring'
import { cn } from '@/lib/utils'
import { usePrototype, type Transaction } from '@/prototype/PrototypeProvider'
import { formatUSPhoneDisplay } from '@/lib/phone'
import { ArrowDownLeft, ArrowUpRight, Car, Coffee, Receipt, ShoppingBag, ShoppingCart } from 'lucide-react'

const icons = { Groceries: ShoppingCart, Dining: Coffee, Transport: Car, Bills: Receipt, Shopping: ShoppingBag, Transfers: ArrowUpRight, Income: ArrowDownLeft }

/** Transaction rows that open a detail sheet. */
export function TransactionList({ items }: { items: Transaction[] }) {
  const { savedPayments } = usePrototype()
  const nameOf = (t: Transaction) => savedPayments.find((p) => p.number === t.counterparty)?.label ?? formatUSPhoneDisplay(t.counterparty)
  const [openId, setOpenId, close] = useBackState<string>('tx')
  const open = items.find((t) => t.id === openId) ?? null
  const [last, setLast] = useState<Transaction | null>(null)
  if (open && open !== last) setLast(open)
  const { toast } = useToast()

  const receipt = async (t: Transaction) => {
    const text = ['anchr demo receipt', `${signedAmount(t)} ${nameOf(t)}`, dayLabel(t), t.note].filter(Boolean).join('\n')
    const result = await share({ title: 'anchr receipt', text })
    if (result === 'copied') toast('Receipt copied', 'success')
    if (result === 'failed') toast('Could not share the receipt', 'error')
  }

  return (
    <>
      {items.map((t) => {
        const Icon = icons[categoryOf(t)]
        return (
          <Row
            key={t.id}
            icon={<Icon className="size-[18px]" />}
            label={nameOf(t)}
            detail={t.status === 'pending' ? `Requested, ${dayLabel(t)}` : `${categoryOf(t)}, ${dayLabel(t)}`}
            value={<span className={cn('font-semibold', t.type === 'deposit' ? 'text-pos' : t.type === 'request' ? 'text-ink-2' : 'text-ink')}>{signedAmount(t)}</span>}
            chevron={false}
            onClick={() => setOpenId(t.id)}
          />
        )
      })}
      <Sheet open={!!open} onClose={close} title="Transaction">
        {last && (
          <>
            <p className="text-center text-[40px] font-semibold tracking-tight">{signedAmount(last)}</p>
            <p className="mt-1 text-center text-[15px] text-ink-2">{nameOf(last)}</p>
            <div className="mt-6 divide-y divide-line overflow-hidden rounded-3xl bg-surface">
              <Row label="Status" value={last.status === 'pending' ? 'Waiting' : 'Completed'} />
              <Row label="Date" value={dayLabel(last)} />
              <Row label="Category" value={categoryOf(last)} />
              <Row label="Type" value={<span className="capitalize">{last.type}</span>} />
              {last.note && <Row label="Note" value={<span className="block max-w-[220px] break-words">{last.note}</span>} />}
            </div>
            <Button tone="quiet" className="mt-4" onClick={() => receipt(last)}><Share className="size-4" /> Share receipt</Button>
          </>
        )}
      </Sheet>
    </>
  )
}

export function Keypad({ onKey, decimal = true }: { onKey: (key: string) => void; decimal?: boolean }) {
  const handler = useRef(onKey)
  const root = useRef<HTMLDivElement>(null)
  useEffect(() => {
    handler.current = onKey
  })

  useEffect(() => {
    const listen = (e: KeyboardEvent) => {
      // A page that is animating out, or a text field, keeps the keys to itself.
      if (root.current?.closest('[data-anim$="out"]')) return
      if ((e.target as HTMLElement).closest('input, textarea')) return
      if (/^\d$/.test(e.key) || (decimal && e.key === '.')) handler.current(e.key)
      else if (e.key === 'Backspace') handler.current('del')
    }
    window.addEventListener('keydown', listen)
    return () => window.removeEventListener('keydown', listen)
  }, [decimal])

  return (
    <div ref={root} className="keypad grid grid-cols-3 gap-1">
      {['1', '2', '3', '4', '5', '6', '7', '8', '9', decimal ? '.' : '', '0', 'del'].map((key) =>
        key ? (
          <button key={key} type="button" aria-label={key === 'del' ? 'Delete' : key} onClick={() => { haptic(6); onKey(key) }} className="flex h-14 [@media(max-height:640px)]:h-11 items-center justify-center rounded-2xl text-[26px] font-medium transition-[background-color,transform] duration-100 active:scale-95 active:bg-sunken">
            {key === 'del' ? <Delete className="size-6" /> : key}
          </button>
        ) : (
          <span key="blank" />
        ),
      )}
    </div>
  )
}

/** Large amount readout. Each new character rises into place. */
export function AmountDisplay({ amount, error }: { amount: string; error?: boolean }) {
  const [whole, decimals] = amount.split('.')
  const text = `${Number(whole || 0).toLocaleString('en-US')}${decimals !== undefined ? `.${decimals}` : ''}`
  return (
    <p aria-live="polite" className={cn('flex justify-center font-semibold tracking-tight transition-colors', text.length > 7 ? 'text-[48px]' : 'text-[68px]', error ? 'shake text-neg' : !amount && 'text-ink-2/80')}>
      <span className="sr-only">${text}</span>
      <span aria-hidden>$</span>
      {[...text].map((char, i) => (
        <span key={`${i}-${char}`} aria-hidden className="pop inline-block">{char}</span>
      ))}
    </p>
  )
}

/** Drag the knob to the end to confirm. Enter or Space also confirms. */
export function SlideToConfirm({ label, onConfirm }: { label: string; onConfirm: () => void }) {
  const track = useRef<HTMLDivElement>(null)
  const knob = useRef<HTMLButtonElement>(null)
  const text = useRef<HTMLSpanElement>(null)
  const start = useRef<number | null>(null)
  const at = useRef({ x: 0, velocity: 0, stop: () => {} })
  const samples = useRef(tracker())
  const [done, setDone] = useState(false)
  const [asking, setAsking] = useState(false)
  const moved = useRef(false)
  const origin = useRef(0)
  const verb = label.replace(/^Slide to /, '')

  const max = () => (track.current?.offsetWidth ?? 0) - 64
  // Pointer positions are in screen pixels; the phone mock is scaled.
  const ratio = () => (track.current ? track.current.offsetWidth / track.current.getBoundingClientRect().width : 1)

  const place = (x: number, velocity = 0) => {
    if (!knob.current || !text.current) return
    at.current.x = x
    at.current.velocity = velocity
    knob.current.style.transform = `translateX(${x}px)`
    text.current.style.opacity = String(Math.min(1, Math.max(0, 1 - x / (max() * 0.6))))
  }
  const settle = (to: number) => {
    at.current.stop()
    at.current.stop = spring({ from: at.current.x, to, velocity: at.current.velocity, damping: 0.85, response: 0.3, onUpdate: place })
  }

  useEffect(() => () => at.current.stop(), [])
  useEffect(() => {
    if (done) place(max())
  })

  const confirm = () => {
    if (done) return
    setDone(true)
    haptic([12, 40, 20])
    settle(max())
    onConfirm()
  }

  // Money only moves when the knob is really dragged to the end; a flick alone is not enough.
  const release = () => {
    if (start.current === null) return
    start.current = null
    at.current.velocity = samples.current.velocity() * ratio()
    if (at.current.x > max() * 0.82) confirm()
    else settle(0)
  }

  // Dragging is never the only way: a tap or a screen reader's activate asks first.
  if (asking && !done) {
    return (
      <div role="group" aria-label={label} className="grid h-16 grid-cols-2 items-center gap-2">
        <Button tone="quiet" autoFocus onClick={() => setAsking(false)}>Not yet</Button>
        <Button
          onClick={() => {
            setDone(true)
            haptic([12, 40, 20])
            onConfirm()
          }}
        >
          {verb.charAt(0).toUpperCase() + verb.slice(1)} now
        </Button>
      </div>
    )
  }

  return (
    <div ref={track} className="relative h-16 w-full select-none rounded-full bg-brand-deep text-white">
      <span ref={text} className="absolute inset-0 flex items-center justify-center pl-8 text-[15px] font-semibold">{label}</span>
      <button
        ref={knob}
        type="button"
        aria-label={label}
        className="absolute left-1 top-1 flex size-14 touch-none items-center justify-center rounded-full bg-mint text-brand-night"
        onPointerDown={(e) => {
          if (done) return
          // Catch it wherever it is, even while it springs back.
          at.current.stop()
          start.current = e.clientX - at.current.x / ratio()
          moved.current = false
          origin.current = e.clientX
          samples.current = tracker()
          e.currentTarget.setPointerCapture(e.pointerId)
        }}
        onPointerMove={(e) => {
          if (start.current === null) return
          samples.current.add(e.clientX)
          if (Math.abs(e.clientX - origin.current) > 8) moved.current = true
          const x = (e.clientX - start.current) * ratio()
          place(x < 0 ? rubberband(x, 120) : x > max() ? max() + rubberband(x - max(), 40) : x)
        }}
        onPointerUp={release}
        onPointerCancel={release}
        onClick={(e) => !done && (e.detail === 0 || !moved.current) && setAsking(true)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            confirm()
          }
        }}
      >
        {done ? <Check className="pop size-6" /> : <ArrowRight className="size-6" />}
      </button>
    </div>
  )
}

export function SuccessMark() {
  return (
    <div className="relative flex size-28 items-center justify-center">
      <span className="seal-ring absolute inset-0 rounded-full bg-mint" />
      <span className="seal relative flex size-28 items-center justify-center rounded-full bg-brand">
        <svg viewBox="0 0 48 48" className="size-14" fill="none" stroke="#fff" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path className="seal-tick" d="M12 25l8 8 16-17" />
        </svg>
      </span>
    </div>
  )
}
