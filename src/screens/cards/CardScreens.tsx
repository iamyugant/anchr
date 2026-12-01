import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { CreditCard, Plus, Receipt } from 'lucide-react'

import { BankCard } from '@/components/fintech/BankCard'
import { NavHeader } from '@/components/fintech/layout/NavHeader'
import { ScreenBody, ScreenFooter, ScreenShell } from '@/components/fintech/layout/ScreenShell'
import { EmptyState, ListRow, PrimaryButton } from '@/components/fintech/ui/Primitives'
import { routes } from '@/lib/routes'
import { DEMO_CARD_HOLDER, formatBalance, usePrototype } from '@/prototype/PrototypeProvider'
import { useToast } from '@/prototype/ToastProvider'

export function CardsScreen() {
  const navigate = useNavigate()
  const { cards } = usePrototype()

  return (
    <ScreenShell
      header={
        <NavHeader
          title="Cards"
          backTo={routes.categories}
          rightAction={
            <button
              type="button"
              aria-label="Add card"
              onClick={() => navigate(routes.addCard)}
              className="flex size-10 items-center justify-center text-[#0F766E]"
            >
              <Plus className="size-5" />
            </button>
          }
        />
      }
    >
      <div className="flex justify-center py-6">
        <BankCard onClick={() => cards[0] && navigate(`/cards/${cards[0].id}`)} />
      </div>
      {cards.map((card) => (
        <ListRow
          key={card.id}
          label={`•••• ${card.last4}`}
          value={card.expires}
          icon={<CreditCard className="size-5" />}
          onClick={() => navigate(`/cards/${card.id}`)}
        />
      ))}
      <ListRow label="Card monitoring" onClick={() => navigate(routes.cardMonitoring)} />
      <ListRow label="Edit card" onClick={() => navigate(routes.editCard)} />
    </ScreenShell>
  )
}

export function AddCardScreen() {
  const navigate = useNavigate()
  const { addCard } = usePrototype()
  const { toast } = useToast()
  const [number, setNumber] = useState('')
  const [holder, setHolder] = useState(DEMO_CARD_HOLDER)

  return (
    <ScreenShell variant="fixed" header={<NavHeader title="Add card" backTo={routes.cards} />}>
      <ScreenBody className="px-6 pt-6">
        <label className="block">
          <span className="text-[12px] font-semibold uppercase tracking-wide text-[#979c9e]">Card number</span>
          <input
            value={number}
            onChange={(e) => setNumber(e.target.value.replace(/\D/g, '').slice(0, 16))}
            placeholder="0000 0000 0000 0000"
            inputMode="numeric"
            className="mt-2 w-full rounded-xl border border-[#e5e8ea] bg-[#f9fafb] px-4 py-3.5 text-[18px] tracking-widest outline-none focus:border-[#0F766E] focus:bg-white"
          />
        </label>
        <label className="mt-6 block">
          <span className="text-[12px] font-semibold uppercase tracking-wide text-[#979c9e]">Cardholder name</span>
          <input
            value={holder}
            onChange={(e) => setHolder(e.target.value)}
            className="mt-2 w-full rounded-xl border border-[#e5e8ea] bg-[#f9fafb] px-4 py-3.5 text-[18px] outline-none focus:border-[#0F766E] focus:bg-white"
          />
        </label>
      </ScreenBody>
      <ScreenFooter>
        <PrimaryButton
          fullWidth
          disabled={number.length < 16}
          onClick={() => {
            addCard({
              last4: number.slice(-4),
              holder: holder.toUpperCase(),
              expires: '09/28',
            })
            toast('Card added', 'success')
            navigate(routes.cards)
          }}
        >
          Add card
        </PrimaryButton>
      </ScreenFooter>
    </ScreenShell>
  )
}

export function CardDetailScreen() {
  const { id } = useParams()
  const { cards } = usePrototype()
  const card = cards.find((c) => c.id === id)

  return (
    <ScreenShell header={<NavHeader title="Card details" backTo={routes.cards} />}>
      {card ? (
        <>
          <ListRow label="Card holder" value={card.holder} />
          <ListRow label="Last 4 digits" value={card.last4} />
          <ListRow label="Expires" value={card.expires} />
          <ListRow label="Balance" value={formatBalance(card.balance)} />
        </>
      ) : (
        <EmptyState
          icon={<CreditCard className="size-6" strokeWidth={2} />}
          title="Card not found"
          description="This card may have been removed or the link is invalid."
        />
      )}
    </ScreenShell>
  )
}

export function CardMonitoringScreen() {
  const { transactions } = usePrototype()

  return (
    <ScreenShell header={<NavHeader title="Card monitoring" backTo={routes.cards} />}>
      {transactions.length === 0 ? (
        <EmptyState
          icon={<Receipt className="size-6" strokeWidth={2} />}
          title="No transactions yet"
          description="Your card activity will show up here after your first payment."
        />
      ) : (
        transactions.map((t) => (
          <div key={t.id} className="flex items-center justify-between border-b border-[#F5F5F4] px-5 py-4">
            <div>
              <p className="font-medium">{t.counterparty}</p>
              <p className="text-[14px] capitalize text-[#78716C]">
                {t.type} · {t.date}
              </p>
            </div>
            <p
              className={`font-bold ${t.type === 'deposit' || t.type === 'request' ? 'text-[#059669]' : 'text-[#1C1917]'}`}
            >
              {t.type === 'deposit' ? '+' : '-'}
              {formatBalance(t.amount)}
            </p>
          </div>
        ))
      )}
    </ScreenShell>
  )
}

export function EditCardScreen() {
  const navigate = useNavigate()
  const { toast } = useToast()

  return (
    <ScreenShell variant="fixed" header={<NavHeader title="Edit card" backTo={routes.cards} />}>
      <ScreenBody className="px-6 pt-6">
        <label className="block">
          <span className="text-[12px] font-semibold uppercase tracking-wide text-[#979c9e]">Card nickname</span>
          <input
            defaultValue="Primary card"
            className="mt-2 w-full rounded-xl border border-[#e5e8ea] bg-[#f9fafb] px-4 py-3.5 text-[18px] outline-none focus:border-[#0F766E] focus:bg-white"
          />
        </label>
      </ScreenBody>
      <ScreenFooter>
        <PrimaryButton
          fullWidth
          onClick={() => {
            toast('Card updated', 'success')
            navigate(routes.cards)
          }}
        >
          Save changes
        </PrimaryButton>
      </ScreenFooter>
    </ScreenShell>
  )
}
