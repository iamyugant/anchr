import { monthCardSpend } from '@/lib/finance'
import { useBack } from '@/lib/back'
import { useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import { CreditCard, Eye, EyeOff, List, Pencil, Plus, Receipt, Snowflake } from 'lucide-react'

import { BankCard } from '@/components/app/BankCard'
import { TransactionList } from '@/components/app/money'
import { Button, EmptyState, Field, Group, IconButton, Row, Screen, Segmented, Toggle, Needed } from '@/components/app/ui'
import { cn } from '@/lib/utils'
import { routes } from '@/lib/routes'
import { formatBalance, usePrototype } from '@/prototype/PrototypeProvider'
import { useToast } from '@/prototype/ToastProvider'

const limits = ['Off', '$500', '$1,000', '$2,500'] as const

export function CardsScreen() {
  const navigate = useNavigate()
  const { cards, toggleFreeze, transactions } = usePrototype()
  const { toast } = useToast()
  const [index, setIndex] = useState(0)
  const [revealed, setRevealed] = useState<string | null>(null)
  const { onlinePayments, cardLimit, setPreference } = usePrototype()
  const limitLabel = limits.find((l) => Number(l.replace(/\D/g, '')) === cardLimit) ?? 'Off'
  const card = cards[Math.min(index, cards.length - 1)]

  return (
    <Screen tabbed title="Cards" action={<IconButton label="Add card" onClick={() => navigate(routes.addCard)}><Plus className="size-5" /></IconButton>}>
      {!card ? (
        <EmptyState icon={<CreditCard className="size-6" />} title="No cards yet" description="Tap + to add one." />
      ) : (
        <>
          <div
            className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-1"
            onScroll={(e) => {
              const el = e.currentTarget
              const width = (el.firstElementChild as HTMLElement).offsetWidth + 12
              setIndex(Math.round(el.scrollLeft / width))
              setRevealed(null)
            }}
          >
            {cards.map((c) => (
              <div key={c.id} className={cn('shrink-0 snap-center', cards.length > 1 ? 'w-[92%]' : 'w-full')}>
                <BankCard card={c} flipped={revealed === c.id} />
              </div>
            ))}
          </div>
          {cards.length > 1 && (
            <div aria-hidden className="mt-3 flex justify-center gap-1.5">
              {cards.map((c) => <span key={c.id} className={cn('h-1.5 w-1.5 rounded-full transition-[transform,background-color] duration-200', c.id === card.id ? 'scale-125 bg-brand' : 'bg-ink-2/30')} />)}
            </div>
          )}

          <div className="mt-4 grid grid-cols-3 gap-2">
            {[
              { label: revealed === card.id ? 'Hide' : 'Show', icon: revealed === card.id ? EyeOff : Eye, run: () => setRevealed(revealed === card.id ? null : card.id) },
              { label: 'Details', icon: List, run: () => navigate(`/cards/${card.id}`) },
              { label: 'Edit', icon: Pencil, run: () => navigate(routes.editCard, { state: { id: card.id } }) },
            ].map(({ label, icon: Icon, run }) => (
              <button key={label} type="button" onClick={run} className="press flex h-[72px] flex-col items-center justify-center gap-1.5 rounded-3xl bg-surface text-[13px] font-semibold">
                <Icon className="size-5 text-brand" />
                {label}
              </button>
            ))}
          </div>

          <Group>
            <label className="cursor-pointer flex items-center gap-3 px-4 py-3">
              <span className="flex size-10 items-center justify-center rounded-full bg-canvas text-brand"><Snowflake className="size-[18px]" /></span>
              <span className="flex-1">
                <span className="block text-[15px] font-medium">Freeze card</span>
                <span className="block text-[13px] text-ink-2">Stops bill payments until you unfreeze</span>
              </span>
              <Toggle
                label="Freeze card"
                checked={!!card.frozen}
                onChange={() => {
                  toggleFreeze(card.id)
                  toast(card.frozen ? 'Card unfrozen' : 'Card frozen', 'success')
                }}
              />
            </label>
          </Group>

          <Group title="Limits">
            <label className="cursor-pointer flex items-center justify-between gap-3 px-4 py-3">
              <span>
                <span className="block text-[15px] font-medium">Online payments</span>
                <span className="block text-[13px] text-ink-2">Turn off to stop bill payments</span>
              </span>
              <Toggle label="Online payments" checked={onlinePayments} onChange={() => setPreference('onlinePayments', !onlinePayments)} />
            </label>
            <div className="px-4 py-3">
              <p className="mb-2 flex justify-between text-[15px] font-medium">
                <span>Monthly limit</span>
                <span className="text-[13px] text-ink-2">{formatBalance(monthCardSpend(transactions))} used</span>
              </p>
              <Segmented label="Monthly card limit" options={limits} value={limitLabel} onChange={(v) => setPreference('cardLimit', v === 'Off' ? null : Number(v.replace(/\D/g, '')))} />
            </div>
          </Group>

          <Group title="Recent" action={<button type="button" onClick={() => navigate(routes.cardMonitoring)} className="press hit hit-tall rounded-full bg-sunken px-3.5 py-1.5 text-[13px] font-semibold">Monitoring</button>}>
            <TransactionList items={transactions.slice(0, 3)} />
          </Group>
        </>
      )}
    </Screen>
  )
}

export function AddCardScreen() {
  const back = useBack(routes.cards)
  const { addCard, name } = usePrototype()
  const { toast } = useToast()
  const [number, setNumber] = useState('')
  const [holder, setHolder] = useState(name.toUpperCase())

  return (
    <Screen
      back={routes.cards}
      title="Add card"
      footer={
        <>
          <Needed items={[number.length < 16 && `${16 - number.length} more card digits`, !holder.trim() && 'the name on the card']} />
          <Button
            disabled={number.length < 16 || !holder.trim()}
            onClick={() => {
              addCard({ last4: number.slice(-4), holder: holder.trim().toUpperCase(), expires: '09/28' })
              toast('Card added', 'success')
              back()
            }}
          >
            Add card
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <p className="rounded-2xl bg-mint px-4 py-3 text-[13px] font-medium text-brand-night">Demo only. Use a made-up number.</p>
        <Field label="Card number" value={number.replace(/(.{4})(?=.)/g, '$1 ')} onChange={(e) => setNumber(e.target.value.replace(/\D/g, '').slice(0, 16))} placeholder="0000 0000 0000 0000" inputMode="numeric" autoComplete="off" />
        <Field label="Name on card" value={holder} onChange={(e) => setHolder(e.target.value)} autoCapitalize="characters" autoComplete="off" maxLength={26} />
      </div>
    </Screen>
  )
}

export function CardDetailScreen() {
  const { id } = useParams()
  const card = usePrototype().cards.find((c) => c.id === id)

  return (
    <Screen back={routes.cards} title="Card details">
      {card ? (
        <Group className="mt-0">
          <Row label="Name on card" value={card.holder} />
          <Row label="Last 4 digits" value={card.last4} />
          <Row label="Expires" value={card.expires} />
          <Row label="Status" value={card.frozen ? 'Frozen' : 'Active'} />
          <Row label="Balance" value={formatBalance(card.balance)} />
        </Group>
      ) : (
        <EmptyState icon={<CreditCard className="size-6" />} title="Card not found" description="This card may have been removed." />
      )}
    </Screen>
  )
}

export function CardMonitoringScreen() {
  const { transactions } = usePrototype()
  return (
    <Screen back={routes.cards} title="Card monitoring">
      {transactions.length === 0 ? (
        <EmptyState icon={<Receipt className="size-6" />} title="No transactions yet" description="Card activity shows up here." />
      ) : (
        <Group className="mt-0">
          <TransactionList items={transactions} />
        </Group>
      )}
    </Screen>
  )
}

export function EditCardScreen() {
  const back = useBack(routes.cards)
  const { cards, setCardHolder } = usePrototype()
  const { toast } = useToast()
  const id = (useLocation().state as { id?: string } | null)?.id
  const card = cards.find((c) => c.id === id) ?? cards[0]
  const [holder, setHolder] = useState(card?.holder ?? '')

  return (
    <Screen
      back={routes.cards}
      title="Edit card"
      footer={
        <Button
          disabled={!card || !holder.trim()}
          onClick={() => {
            setCardHolder(card.id, holder.trim().toUpperCase())
            toast('Card updated', 'success')
            back()
          }}
        >
          Save changes
        </Button>
      }
    >
      <Field label="Name on card" value={holder} onChange={(e) => setHolder(e.target.value)} autoCapitalize="characters" autoComplete="off" maxLength={26} />
    </Screen>
  )
}
