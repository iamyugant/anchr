import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Check, Clock, Plus, Wallet } from 'lucide-react'

import { NavHeader } from '@/components/fintech/layout/NavHeader'
import { ScreenBody, ScreenFooter, ScreenShell } from '@/components/fintech/layout/ScreenShell'
import { EmptyState, ListRow, PrimaryButton } from '@/components/fintech/ui/Primitives'
import {
  US_PHONE_PLACEHOLDER,
  US_PHONE_PREFIX,
  formatUSPhoneDisplay,
  formatUSPhoneInput,
  isValidUSPhone,
} from '@/lib/phone'
import { routes } from '@/lib/routes'
import { formatBalance, usePrototype } from '@/prototype/PrototypeProvider'
import { useToast } from '@/prototype/ToastProvider'

type PayLocationState = { recipient?: string; label?: string }

function AmountForm({
  title,
  backTo,
  onSubmit,
  submitLabel,
  flowType,
}: {
  title: string
  backTo: string
  onSubmit: (amount: string, recipient: string) => boolean
  submitLabel: string
  flowType: 'payment' | 'transfer' | 'request'
}) {
  const { balance } = usePrototype()
  const location = useLocation()
  const state = (location.state as PayLocationState | null) ?? {}
  const [amount, setAmount] = useState('')
  const [recipient, setRecipient] = useState(state.recipient ?? US_PHONE_PREFIX)

  const parsed = parseFloat(amount)
  const insufficient = parsed > balance
  const canSubmit = parsed > 0 && isValidUSPhone(recipient) && (flowType === 'request' || !insufficient)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async () => {
    if (!canSubmit || loading) return
    setLoading(true)
    await new Promise((resolve) => setTimeout(resolve, 650))
    const ok = onSubmit(amount, recipient)
    if (!ok) setLoading(false)
  }

  return (
    <ScreenShell variant="fixed" header={<NavHeader title={title} backTo={backTo} />}>
      <ScreenBody className="px-6 pt-6">
        <div className="mb-6 rounded-xl bg-celadon-soft px-4 py-3">
          <p className="text-[12px] font-medium uppercase tracking-wide text-ink-muted">Available balance</p>
          <p className="text-[22px] font-bold text-fir">{formatBalance(balance)}</p>
        </div>

        {state.label && (
          <p className="mb-4 text-[14px] text-ink-muted">
            Paying <span className="font-medium text-ink">{state.label}</span>
          </p>
        )}

        <label className="block">
          <span className="text-[12px] font-semibold uppercase tracking-wide text-ink-muted">Amount</span>
          <div className="relative mt-2">
            <span className="absolute left-0 top-1/2 -translate-y-1/2 text-[32px] font-bold text-ink-muted">$</span>
            <input
              type="text"
              inputMode="decimal"
              value={amount}
              onChange={(e) => setAmount(e.target.value.replace(/[^\d.]/g, ''))}
              placeholder="0.00"
              className="w-full border-b-2 border-line bg-transparent py-3 pl-8 text-[32px] font-bold outline-none focus:border-fjord"
            />
          </div>
          {insufficient && (
            <p className="mt-2 text-[13px] font-medium text-danger">Insufficient balance</p>
          )}
        </label>
        <label className="mt-10 block">
          <span className="text-[12px] font-semibold uppercase tracking-wide text-ink-muted">
            Recipient / Phone
          </span>
          <input
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            value={recipient}
            onChange={(e) => setRecipient(formatUSPhoneInput(e.target.value))}
            placeholder={US_PHONE_PLACEHOLDER}
            className="mt-2 w-full rounded-xl border border-line bg-surface px-4 py-3.5 text-[18px] outline-none focus:border-fjord focus:bg-paper"
          />
        </label>
      </ScreenBody>
      <ScreenFooter>
        <PrimaryButton
          fullWidth
          loading={loading}
          disabled={!canSubmit}
          onClick={handleSubmit}
        >
          {submitLabel}
        </PrimaryButton>
      </ScreenFooter>
    </ScreenShell>
  )
}

function SuccessScreen({
  title,
  detail,
  onDone,
}: {
  title: string
  detail?: string
  onDone: () => void
}) {
  const { balance } = usePrototype()

  return (
    <ScreenShell variant="fixed">
      <ScreenBody className="items-center justify-center px-8 text-center">
        <div className="flex size-20 items-center justify-center rounded-full bg-celadon-soft">
          <Check className="size-10 text-fir" strokeWidth={2.5} />
        </div>
        <h2 className="mt-6 text-[24px] font-bold">{title}</h2>
        {detail && <p className="mt-2 text-[15px] text-ink-muted">{detail}</p>}
        <p className="mt-4 text-[14px] text-ink-muted">
          New balance: <span className="font-bold text-ink">{formatBalance(balance)}</span>
        </p>
      </ScreenBody>
      <ScreenFooter>
        <PrimaryButton fullWidth onClick={onDone}>
          Back to home
        </PrimaryButton>
      </ScreenFooter>
    </ScreenShell>
  )
}

export function PayScreen() {
  const navigate = useNavigate()
  const { sendMoney } = usePrototype()
  const { toast } = useToast()
  const [done, setDone] = useState<{ amount: string; recipient: string } | null>(null)

  if (done) {
    return (
      <SuccessScreen
        title="Payment sent!"
        detail={`${formatBalance(parseFloat(done.amount))} sent successfully`}
        onDone={() => navigate(routes.main)}
      />
    )
  }

  return (
    <AmountForm
      title="Pay"
      backTo={routes.main}
      submitLabel="Pay now"
      flowType="payment"
      onSubmit={(amount, recipient) => {
        const ok = sendMoney(parseFloat(amount), recipient, 'payment')
        if (!ok) {
          toast('Insufficient balance', 'error')
          return false
        }
        toast('Payment processed', 'success')
        setDone({ amount, recipient })
        return true
      }}
    />
  )
}

export function SendScreen() {
  const navigate = useNavigate()
  const { sendMoney } = usePrototype()
  const { toast } = useToast()
  const [done, setDone] = useState<{ amount: string; recipient: string } | null>(null)

  if (done) {
    return (
      <SuccessScreen
        title="Transfer complete!"
        detail={`${formatBalance(parseFloat(done.amount))} sent to ${formatUSPhoneDisplay(done.recipient)}`}
        onDone={() => navigate(routes.main)}
      />
    )
  }

  return (
    <AmountForm
      title="Send"
      backTo={routes.main}
      submitLabel="Send money"
      flowType="transfer"
      onSubmit={(amount, recipient) => {
        const ok = sendMoney(parseFloat(amount), recipient, 'transfer')
        if (!ok) {
          toast('Insufficient balance', 'error')
          return false
        }
        toast('Money sent', 'success')
        setDone({ amount, recipient })
        return true
      }}
    />
  )
}

export function RequestScreen() {
  const navigate = useNavigate()
  const { requestMoney } = usePrototype()
  const { toast } = useToast()
  const [done, setDone] = useState<{ amount: string; recipient: string } | null>(null)

  if (done) {
    return (
      <SuccessScreen
        title="Request sent!"
        detail={`Requested ${formatBalance(parseFloat(done.amount))} from ${formatUSPhoneDisplay(done.recipient)}`}
        onDone={() => navigate(routes.main)}
      />
    )
  }

  return (
    <AmountForm
      title="Request"
      backTo={routes.main}
      submitLabel="Request money"
      flowType="request"
      onSubmit={(amount, recipient) => {
        requestMoney(parseFloat(amount), recipient)
        toast('Request sent', 'success')
        setDone({ amount, recipient })
        return true
      }}
    />
  )
}

export function PendingScreen() {
  const { pendingRequests, acceptPending } = usePrototype()
  const { toast } = useToast()

  return (
    <ScreenShell header={<NavHeader title="Pending" backTo={routes.main} />}>
      {pendingRequests.length === 0 ? (
        <EmptyState
          icon={<Clock className="size-6" strokeWidth={2} />}
          title="No pending requests"
          description="When someone requests money from you, it will show up here."
        />
      ) : (
        pendingRequests.map((p) => (
          <div key={p.id} className="flex items-center justify-between border-b border-line/50 px-5 py-4">
            <div>
              <p className="text-[16px] font-medium">{p.from}</p>
              <p className="text-[14px] text-ink-muted">{p.status}</p>
            </div>
            <div className="text-right">
              <p className="text-[16px] font-bold">{formatBalance(p.amount)}</p>
              <button
                type="button"
                onClick={() => {
                  acceptPending(p.id)
                  toast(`Accepted ${formatBalance(p.amount)}`, 'success')
                }}
                className="rounded-lg px-3 py-1.5 text-[14px] font-medium text-fir active:bg-celadon-soft"
              >
                Accept
              </button>
            </div>
          </div>
        ))
      )}
    </ScreenShell>
  )
}

export function SavedPaymentsScreen() {
  const navigate = useNavigate()
  const { savedPayments, addSavedPayment } = usePrototype()
  const { toast } = useToast()

  return (
    <ScreenShell
      header={
        <NavHeader
          title="Saved payments"
          backTo={routes.main}
          rightAction={
            <button
              type="button"
              aria-label="Add payment"
              onClick={() => {
                addSavedPayment({
                  label: 'New',
                  number: '+1 (555) 000-0000',
                  provider: 'other',
                })
                toast('Payment added', 'success')
              }}
              className="flex size-10 items-center justify-center text-fir"
            >
              <Plus className="size-5" />
            </button>
          }
        />
      }
    >
      {savedPayments.length === 0 ? (
        <EmptyState
          icon={<Wallet className="size-6" strokeWidth={2} />}
          title="No saved payments"
          description="Tap + to save a biller or recipient for quick pay."
        />
      ) : (
        savedPayments.map((p) => (
          <ListRow
            key={p.id}
            label={p.label}
            value={formatUSPhoneDisplay(p.number)}
            onClick={() => navigate(routes.pay, { state: { recipient: p.number, label: p.label } })}
          />
        ))
      )}
    </ScreenShell>
  )
}

export function TransferScreen() {
  const navigate = useNavigate()
  const { sendMoney } = usePrototype()
  const { toast } = useToast()
  const [done, setDone] = useState(false)

  if (done) {
    return <SuccessScreen title="Transfer complete!" onDone={() => navigate(routes.main)} />
  }

  return (
    <AmountForm
      title="Transfer"
      backTo={routes.main}
      submitLabel="Transfer"
      flowType="transfer"
      onSubmit={(amount, recipient) => {
        const ok = sendMoney(parseFloat(amount), recipient, 'transfer')
        if (!ok) {
          toast('Insufficient balance', 'error')
          return false
        }
        toast('Transfer initiated', 'success')
        setDone(true)
        return true
      }}
    />
  )
}
