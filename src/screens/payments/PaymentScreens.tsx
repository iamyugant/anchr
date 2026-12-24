import { useBackState } from '@/lib/back'
import { type FormEvent, useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Clock, Contact, Plus, Trash2, Wallet } from 'lucide-react'

import { AmountDisplay, Keypad, SlideToConfirm, SuccessMark } from '@/components/app/money'
import { nextAmount } from '@/lib/money'
import { Avatar, Button, EmptyState, Field, Group, BackButton, IconButton, Row, Screen, Sheet } from '@/components/app/ui'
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
  const { balance, savedPayments, cards, sendMoney, requestMoney } = usePrototype()
  const { toast } = useToast()

  const [amountStep, openAmount, leaveAmount] = useBackState<boolean>('amountStep')
  const [reviewing, openReview, closeReview] = useBackState<boolean>('review')
  const [recipient, setRecipient] = useState(prefill.recipient ?? US_PHONE_PREFIX)
  const [amount, setAmount] = useState('')
  const [note, setNote] = useState('')
  const [done, setDone] = useState<Transaction | null>(null)

  const value = Number(amount)
  const step = prefill.recipient || (amountStep && isValidUSPhone(recipient)) ? 'amount' : 'who'
  const review = !!reviewing && value > 0 && !done

  // Once sent, the phone's back leaves the flow instead of reopening the form.
  const sentSeen = useRef(false)
  const sent = !!(location.state as { sent?: boolean } | null)?.sent
  useEffect(() => {
    if (sent) sentSeen.current = true
    else if (sentSeen.current) navigate(routes.main, { replace: true })
  }, [sent, navigate])

  const changeRecipient = () => {
    if (prefill.recipient) navigate(location.pathname, { state: null })
    else leaveAmount()
  }
  const tooMuch = flow !== 'request' && value > balance
  // A frozen card blocks bill payments, not account transfers.
  const frozen = flow === 'pay' && !!cards[0]?.frozen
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
      const tx = flow === 'request'
        ? requestMoney(value, recipient, note.trim() || undefined)
        : sendMoney(value, recipient, flow === 'pay' ? 'payment' : 'transfer', note.trim() || undefined)
      if (tx) {
        setDone(tx)
        navigate(location.pathname, { replace: true, state: { ...(location.state as object), review: undefined, sent: true } })
      } else {
        closeReview()
        toast('Insufficient balance', 'error')
      }
    }, 600)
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
          <p className={tooMuch || frozen ? 'mt-1 text-[14px] font-medium text-neg' : 'mt-1 text-[14px] text-ink-2'}>
            {frozen ? 'Your card is frozen' : tooMuch ? 'Insufficient balance' : `Balance ${formatBalance(balance)}`}
          </p>
          <input aria-label="Note" enterKeyHint="done" autoCapitalize="sentences" onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()} value={note} onChange={(e) => setNote(e.target.value)} maxLength={60} placeholder="Add a note" className="mt-5 h-11 w-60 rounded-full bg-surface px-4 text-center text-[16px] outline-none" />
        </div>

        <Keypad onKey={(k) => setAmount((a) => nextAmount(a, k))} />
        <Button className="mt-3" disabled={!(value > 0) || tooMuch || frozen} onClick={() => openReview(true)}>Review</Button>
      </div>

      <Sheet open={review} onClose={closeReview} title="Check the details">
        <div className="divide-y divide-line overflow-hidden rounded-3xl bg-surface">
          <Row label="Amount" value={<b className="text-[17px] text-ink">{formatBalance(value)}</b>} />
          <Row label={flow === 'request' ? 'From' : 'To'} value={name} />
          {note.trim() && <Row label="Note" value={<span className="block max-w-[220px] break-words">{note.trim()}</span>} />}
          {flow !== 'request' && <Row label="Balance after" value={formatBalance(balance - value)} />}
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
  const { pendingRequests, balance, acceptPending, declinePending } = usePrototype()
  const { toast } = useToast()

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
                  declinePending(p.id)
                  toast('Request declined')
                }}
              >
                Decline
              </Button>
              <Button
                className="h-12"
                disabled={p.amount > balance}
                onClick={() => {
                  acceptPending(p.id)
                  toast(`Paid ${formatBalance(p.amount)} to ${p.from}`, 'success')
                }}
              >
                Pay
              </Button>
            </div>
          </article>
        ))}
      </div>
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
          <Button type="submit" disabled={!valid}>Save</Button>
        </form>
      </Sheet>
    </Screen>
  )
}
