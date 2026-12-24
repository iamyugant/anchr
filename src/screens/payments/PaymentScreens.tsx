import type { Hold } from '@/prototype/PrototypeProvider'
import { waitLabel } from '@/lib/time'
import { readRequest } from '@/lib/link'
import { available, cardBlock } from '@/lib/finance'
import { HeldNotice } from '@/components/app/HeldNotice'
import { useBackState } from '@/lib/back'
import { type FormEvent, useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Clock, Contact, Plus, Trash2, Wallet } from 'lucide-react'

import { AmountDisplay, Keypad, SlideToConfirm, SuccessMark } from '@/components/app/money'
import { nextAmount } from '@/lib/money'
import { Avatar, Button, EmptyState, Field, Group, BackButton, IconButton, Row, Screen, Sheet, Needed } from '@/components/app/ui'
import { US_PHONE_PLACEHOLDER, US_PHONE_PREFIX, formatUSPhoneDisplay, formatUSPhoneInput, isValidUSPhone } from '@/lib/phone'
import { routes } from '@/lib/routes'
import { formatBalance, usePrototype, type Transaction } from '@/prototype/PrototypeProvider'
import { useToast } from '@/prototype/ToastProvider'

type Flow = 'pay' | 'send' | 'request' | 'transfer'

const copy = {
  pay: { title: 'Pay', slide: 'Slide to pay', done: 'Payment sent' },
  send: { title: 'Send', slide: 'Slide to send', done: 'Money sent' },
  request: { title: 'Request', slide: 'Slide to request', done: 'Request sent' },
  transfer: { title: 'Transfer', slide: 'Slide to transfer', done: 'Transfer complete' },
}

/** Recipient, then amount, then slide to confirm. */
function MoneyFlow({ flow }: { flow: Flow }) {
  const navigate = useNavigate()
  const location = useLocation()
  const prefill = (location.state as { recipient?: string; label?: string } | null) ?? {}
  const state = usePrototype()
  const { balance, savedPayments, sendMoney, requestMoney, cancelHold, holds } = state
  // Opened from a request link: filled in, still waiting for the slide.
  const [linked] = useState(() => (flow === 'send' ? readRequest(location.search) : null))
  const { toast } = useToast()

  const [amountStep, openAmount, leaveAmount] = useBackState<boolean>('amountStep')
  const [reviewing, openReview, closeReview] = useBackState<boolean>('review')
  const [recipient, setRecipient] = useState(prefill.recipient ?? linked?.recipient ?? US_PHONE_PREFIX)
  const [amount, setAmount] = useState(linked?.amount ?? (location.state as { amount?: string } | null)?.amount ?? '')
  const [note, setNote] = useState('')
  const [done, setDone] = useState<Transaction | null>(null)
  const [held, setHeld] = useState<Hold | null>(null)

  const value = Number(amount)
  const step = prefill.recipient || linked || (amountStep && isValidUSPhone(recipient)) ? 'amount' : 'who'
  const review = !!reviewing && value > 0 && !done && !held

  // Once sent, the phone's back leaves the flow instead of reopening the form.
  const sentSeen = useRef(false)
  const sent = !!(location.state as { sent?: boolean } | null)?.sent
  useEffect(() => {
    if (sent) sentSeen.current = true
    else if (sentSeen.current) navigate(routes.main, { replace: true })
  }, [sent, navigate])

  const changeRecipient = () => {
    if (prefill.recipient || linked) navigate(location.pathname, { state: null })
    else leaveAmount()
  }
  const spendable = available(state)
  const tooMuch = flow !== 'request' && value > spendable
  // Card rules apply to bill payments, not account transfers.
  const blocked = flow === 'pay' ? cardBlock(state, value) : null
  const name = savedPayments.find((p) => p.number === recipient)?.label ?? formatUSPhoneDisplay(recipient)

  // The phone's own contact picker, where the browser offers it (Chrome on Android).
  const contacts = (navigator as Navigator & { contacts?: { select: (p: string[], o: { multiple: boolean }) => Promise<{ tel?: string[] }[]> } }).contacts
  const pick = async () => {
    try {
      const [person] = await contacts!.select(['tel'], { multiple: false })
      if (person?.tel?.[0]) setRecipient(formatUSPhoneInput(person.tel[0]))
    } catch {
      toast('Could not open contacts', 'error')
    }
  }

  const submit = () => {
    setTimeout(() => {
      const note_ = note.trim() || undefined
      const result = flow === 'request'
        ? ({ status: 'sent', tx: requestMoney(value, recipient, note_) } as const)
        : sendMoney(value, recipient, flow === 'pay' ? 'payment' : 'transfer', note_)
      if (result) {
        if (result.status === 'sent') setDone(result.tx)
        else setHeld(result.hold)
        navigate(location.pathname, { replace: true, state: { ...(location.state as object), review: undefined, sent: true } })
      } else {
        closeReview()
        toast('Insufficient balance', 'error')
      }
    }, 600)
  }

  if (held) {
    const waiting = holds.some((h) => h.id === held.id)
    return (
      <Screen footer={<Button onClick={() => navigate(routes.main, { replace: true })}>Back to home</Button>}>
        <HeldNotice
          hold={held}
          name={name}
          waiting={waiting}
          onCancel={() => {
            cancelHold(held.id)
            toast('Send cancelled', 'success')
            navigate(routes.main, { replace: true })
          }}
        />
      </Screen>
    )
  }

  if (done) {
    return (
      <Screen footer={<Button onClick={() => navigate(routes.main, { replace: true })}>Back to home</Button>}>
        <div className="flex h-full flex-col items-center justify-center text-center">
          <SuccessMark />
          <div className="stagger mt-8">
            <h1 className="text-[26px] font-semibold tracking-tight">{copy[flow].done}</h1>
            <p className="mt-2 text-[40px] font-semibold tracking-tight">{formatBalance(done.amount)}</p>
            <p className="mt-1 text-[15px] text-ink-2">{flow === 'request' ? 'from' : 'to'} {name}</p>
            <p className="mt-6 text-[14px] text-ink-2">Balance {formatBalance(balance)}</p>
          </div>
        </div>
      </Screen>
    )
  }

  if (step === 'who') {
    const next = (e: FormEvent) => {
      e.preventDefault()
      if (isValidUSPhone(recipient)) openAmount(true)
    }
    return (
      <Screen back title={copy[flow].title}>
        <form onSubmit={next} className="space-y-3">
          <Field label="Recipient phone number" type="tel" inputMode="tel" autoComplete="off" value={recipient} onChange={(e) => setRecipient(formatUSPhoneInput(e.target.value))} placeholder={US_PHONE_PLACEHOLDER} enterKeyHint="next" />
          {contacts && <Button tone="quiet" onClick={pick}><Contact className="size-4" /> Choose from contacts</Button>}
          <Button type="submit" disabled={!isValidUSPhone(recipient)}>Continue</Button>
        </form>
        {savedPayments.length > 0 && (
          <Group title="Saved">
            {savedPayments.map((p) => (
              <Row
                key={p.id}
                icon={<Avatar name={p.label} />}
                label={p.label}
                detail={formatUSPhoneDisplay(p.number)}
                onClick={() => {
                  setRecipient(p.number)
                  openAmount(true)
                }}
              />
            ))}
          </Group>
        )}
      </Screen>
    )
  }

  return (
    <Screen>
      <div className="pay-entry pop flex h-full flex-col">
        <div className="flex items-center gap-3 py-2">
          <BackButton label="Change recipient" onClick={changeRecipient} />
          <Avatar name={name} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[15px] font-semibold">{copy[flow].title} {flow === 'request' ? 'from' : 'to'} {name}</p>
            <p className="truncate text-[13px] text-ink-2">{formatUSPhoneDisplay(recipient)}</p>
          </div>
        </div>

        <div className="flex min-h-0 flex-1 flex-col items-center justify-center">
          <AmountDisplay amount={amount} error={tooMuch} />
          <p className={tooMuch || blocked ? 'mt-1 text-[14px] font-medium text-neg' : 'mt-1 text-[14px] text-ink-2'}>
            {blocked ? blocked : tooMuch ? 'Insufficient balance' : `${holds.length ? 'Available' : 'Balance'} ${formatBalance(spendable)}`}
          </p>
          <input aria-label="Note" enterKeyHint="done" autoCapitalize="sentences" onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()} value={note} onChange={(e) => setNote(e.target.value)} maxLength={60} placeholder="Add a note" className="mt-5 h-11 w-60 rounded-full bg-surface px-4 text-center text-[16px] outline-none" />
        </div>

        <Keypad onKey={(k) => setAmount((a) => nextAmount(a, k))} />
        <Button className="mt-3" disabled={!(value > 0) || tooMuch || !!blocked} onClick={() => openReview(true)}>Review</Button>
      </div>

      <Sheet open={review} onClose={closeReview} title="Check the details">
        <div className="divide-y divide-line overflow-hidden rounded-3xl bg-surface">
          <Row label="Amount" value={<b className="text-[17px] text-ink">{formatBalance(value)}</b>} />
          <Row label={flow === 'request' ? 'From' : 'To'} value={name} />
          {note.trim() && <Row label="Note" value={<span className="block max-w-[220px] break-words">{note.trim()}</span>} />}
          {flow !== 'request' && <Row label="Balance after" value={formatBalance(balance - value)} />}
          {flow !== 'request' && state.anchorOver !== null && value >= state.anchorOver && <Row label="Anchor hold" value={`Waits ${waitLabel(state.anchorSeconds)}, you can cancel`} />}
        </div>
        <div className="mt-4">{review && <SlideToConfirm label={copy[flow].slide} onConfirm={submit} />}</div>
      </Sheet>
    </Screen>
  )
}

export const PayScreen = () => <MoneyFlow flow="pay" />
export const SendScreen = () => <MoneyFlow flow="send" />
export const RequestScreen = () => <MoneyFlow flow="request" />
export const TransferScreen = () => <MoneyFlow flow="transfer" />

export function PendingScreen() {
  const state = usePrototype()
  const { pendingRequests, acceptPending, declinePending } = state
  const spendable = available(state)
  const { toast } = useToast()
  const [payingId, setPaying, closePaying] = useBackState<string>('payRequest')
  const paying = pendingRequests.find((p) => p.id === payingId)
  const [last, setLast] = useState(paying)
  if (paying && paying !== last) setLast(paying)

  const pay = () => {
    if (!paying) return
    const result = acceptPending(paying.id)
    if (result === 'sent') toast(`Paid ${formatBalance(paying.amount)} to ${paying.from}`, 'success')
    if (result === 'held') toast(`Waits ${waitLabel(state.anchorSeconds)}. Cancel it on Home.`, 'success')
    closePaying()
  }

  return (
    <Screen back={routes.main} title="Pending">
      {pendingRequests.length === 0 && <EmptyState icon={<Clock className="size-6" />} title="No pending requests" description="When someone asks you for money, it shows up here." />}
      <div className="space-y-3">
        {pendingRequests.map((p) => (
          <article key={p.id} className="pop rounded-3xl bg-surface p-4">
            <div className="flex items-center gap-3">
              <Avatar name={p.from} />
              <p className="min-w-0 flex-1 text-[15px]"><b>{p.from}</b> asks for</p>
              <p className="text-[20px] font-semibold">{formatBalance(p.amount)}</p>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <Button
                tone="quiet"
                className="h-12"
                onClick={() => {
                  if (!window.confirm(`Decline ${p.from}'s request for ${formatBalance(p.amount)}?`)) return
                  declinePending(p.id)
                  toast('Request declined')
                }}
              >
                Decline
              </Button>
              <Button
                className="h-12"
                disabled={p.amount > spendable}
                onClick={() => setPaying(p.id)}
              >
                Pay
              </Button>
            </div>
          </article>
        ))}
      </div>
      <Sheet open={!!paying} onClose={closePaying} title="Pay this request">
        {last && (
          <>
            <div className="divide-y divide-line overflow-hidden rounded-3xl bg-surface">
              <Row label="To" value={last.from} />
              <Row label="Amount" value={<b className="text-[17px] text-ink">{formatBalance(last.amount)}</b>} />
              <Row label="Balance after" value={formatBalance(spendable - last.amount)} />
              {state.anchorOver !== null && last.amount >= state.anchorOver && <Row label="Anchor hold" value={`Waits ${waitLabel(state.anchorSeconds)}, you can cancel`} />}
            </div>
            <div className="mt-4">{paying && <SlideToConfirm label="Slide to pay" onConfirm={pay} />}</div>
          </>
        )}
      </Sheet>
    </Screen>
  )
}

export function SavedPaymentsScreen() {
  const navigate = useNavigate()
  const { savedPayments, addSavedPayment, removeSavedPayment } = usePrototype()
  const { toast } = useToast()
  const [adding, setAdding, closeAdding] = useBackState<boolean>('adding')
  const [label, setLabel] = useState('')
  const [number, setNumber] = useState(US_PHONE_PREFIX)
  const valid = !!label.trim() && isValidUSPhone(number)

  const save = (e: FormEvent) => {
    e.preventDefault()
    if (!valid) return
    addSavedPayment({ label: label.trim(), number, provider: 'other' })
    toast('Saved', 'success')
    closeAdding()
    setLabel('')
    setNumber(US_PHONE_PREFIX)
  }

  return (
    <Screen back={routes.main} title="Saved payments" action={<IconButton label="Add payment" onClick={() => setAdding(true)}><Plus className="size-5" /></IconButton>}>
      {savedPayments.length === 0 ? (
        <EmptyState icon={<Wallet className="size-6" />} title="No saved payments" description="Tap + to save a biller or person." />
      ) : (
        <Group className="mt-0">
          {savedPayments.map((p) => (
            <div key={p.id} className="flex items-center pr-3">
              <div className="min-w-0 flex-1">
                <Row icon={<Avatar name={p.label} />} label={p.label} detail={formatUSPhoneDisplay(p.number)} chevron={false} onClick={() => navigate(routes.pay, { state: { recipient: p.number, label: p.label } })} />
              </div>
              <IconButton label={`Remove ${p.label}`} className="bg-canvas text-ink-2" onClick={() => window.confirm(`Remove ${p.label}?`) && removeSavedPayment(p.id)}><Trash2 className="size-4" /></IconButton>
            </div>
          ))}
        </Group>
      )}
      <Sheet open={!!adding} onClose={closeAdding} title="New saved payment">
        <form onSubmit={save} className="space-y-4">
          <Field label="Name" value={label} onChange={(e) => setLabel(e.target.value)} autoCapitalize="words" autoComplete="off" maxLength={32} placeholder="Water company" />
          <Field label="Phone number" type="tel" inputMode="tel" autoComplete="off" value={number} onChange={(e) => setNumber(formatUSPhoneInput(e.target.value))} />
          <Needed items={[!label.trim() && 'a name', !isValidUSPhone(number) && 'a 10-digit number']} />
          <Button type="submit" disabled={!valid}>Save</Button>
        </form>
      </Sheet>
    </Screen>
  )
}
