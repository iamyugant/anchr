import { safeToSpend, shortDay } from '@/lib/finance'
import { HeldBanner } from '@/components/app/HeldNotice'
import { useEffect, useState, type CSSProperties } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowDownLeft, ArrowUpRight, Bell, CalendarClock, Car, Clock, Scale, Users, Eye, EyeOff, Gift, Home, Plus, Receipt, Search } from 'lucide-react'

import { TransactionList } from '@/components/app/money'
import { Avatar, Balance, Group, IconButton, Row, Screen } from '@/components/app/ui'
import { formatUSPhoneDisplay } from '@/lib/phone'
import { routes } from '@/lib/routes'
import { formatBalance, usePrototype } from '@/prototype/PrototypeProvider'

const actions = [
  { label: 'Send', path: routes.send, icon: ArrowUpRight },
  { label: 'Request', path: routes.request, icon: ArrowDownLeft },
  { label: 'Pay', path: routes.pay, icon: Receipt },
  { label: 'Pending', path: routes.pending, icon: Clock },
]

// The entrance plays once per visit to the site, not on every return to Home.
let entered = false

export function HomeScreen() {
  const navigate = useNavigate()
  const state = usePrototype()
  const { holds, scheduled, cancelHold } = state
  const { name, balance, hideBalance, toggleHideBalance, transactions, pendingRequests, savedPayments, goals, cards, cars, bonuses } = state
  const [animate] = useState(() => !entered)
  useEffect(() => {
    entered = true
  }, [])
  const at = (i: number) => ({ '--i': i }) as CSSProperties
  const saved = goals.reduce((sum, g) => sum + g.saved, 0)

  return (
    <Screen tabbed>
      <div className={animate ? 'stagger' : undefined}>
        <div style={at(0)} className="flex items-center gap-3 py-2">
          <button type="button" aria-label="Your account" onClick={() => navigate(routes.account)} className="press hit rounded-full">
            <Avatar name={name} />
          </button>
          <p className="min-w-0 flex-1 truncate text-[17px] font-semibold">Hi, {name.split(' ')[0]}</p>
          <IconButton label="Search" onClick={() => navigate(routes.search)}><Search className="size-5" /></IconButton>
          <IconButton label="Notifications" className="relative" onClick={() => navigate(routes.notifications)}>
            <Bell className="size-5" />
            {pendingRequests.length > 0 && <span className="absolute right-2.5 top-2.5 size-2 rounded-full bg-neg ring-2 ring-surface" />}
          </IconButton>
        </div>

        <section style={at(1)} className="on-dark relative mt-2 overflow-hidden rounded-[32px] bg-brand-night p-5 text-white">
          <span aria-hidden className="absolute -right-24 -top-24 size-72 rounded-full bg-[radial-gradient(closest-side,rgb(20_184_166/0.45),transparent)]" />
          <div className="relative flex items-center gap-2 text-[14px] text-white/70">
            Total balance
            <button type="button" aria-label={hideBalance ? 'Show balance' : 'Hide balance'} aria-pressed={hideBalance} onClick={toggleHideBalance} className="press hit z-10 -m-2 flex size-10 items-center justify-center">
              {hideBalance ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
          <Balance value={balance} className="relative mt-1 text-[44px] font-semibold leading-none tracking-tight" />
          <button type="button" onClick={() => navigate(routes.scheduled)} className="press hit hit-tall relative mt-2 rounded-full bg-white/[0.12] px-3 py-1.5 text-[13px] font-medium">
            Safe to spend <span className={hideBalance ? 'blur-[6px]' : undefined}>{formatBalance(safeToSpend(state))}</span>
          </button>
          <div className="relative mt-6 grid grid-cols-4">
            {actions.map(({ label, path, icon: Icon }) => (
              <button key={label} type="button" onClick={() => navigate(path)} className="press flex flex-col items-center gap-2 text-[13px] font-medium">
                <span className="relative flex size-14 items-center justify-center rounded-full bg-white/[0.12]">
                  <Icon className="size-[22px] text-mint" />
                  {label === 'Pending' && pendingRequests.length > 0 && (
                    <span className="absolute -right-0.5 -top-0.5 flex size-5 items-center justify-center rounded-full bg-mint text-[11px] font-bold text-brand-night">{pendingRequests.length}</span>
                  )}
                </span>
                {label}
              </button>
            ))}
          </div>
        </section>

        {holds.map((hold) => (
          <HeldBanner key={hold.id} hold={hold} name={savedPayments.find((p) => p.number === hold.recipient)?.label ?? formatUSPhoneDisplay(hold.recipient)} onCancel={() => cancelHold(hold.id)} />
        ))}

        <div style={at(2)} className="mt-3 grid grid-cols-2 gap-3">
          <button type="button" onClick={() => navigate(routes.split)} className="press flex items-center gap-2.5 rounded-3xl bg-surface p-4 text-left text-[14px] font-semibold"><Users className="size-5 text-brand" /> Split a bill</button>
          <button type="button" onClick={() => navigate(routes.afford)} className="press flex items-center gap-2.5 rounded-3xl bg-surface p-4 text-left text-[14px] font-semibold"><Scale className="size-5 text-brand" /> Can I afford it?</button>
        </div>

        {scheduled.length > 0 && (
          <div style={at(2)}>
            <Group title="Upcoming" action={<More onClick={() => navigate(routes.scheduled)} label="See all" />}>
              {[...scheduled].sort((a, b) => a.next.localeCompare(b.next)).slice(0, 2).map((item) => (
                <Row key={item.id} icon={<CalendarClock className="size-[18px]" />} label={item.name} detail={shortDay(item.next)} value={formatBalance(item.amount)} onClick={() => navigate(routes.scheduled)} chevron={false} />
              ))}
            </Group>
          </div>
        )}

        <div style={at(2)}>
          <Group title="Activity" action={<More onClick={() => navigate(routes.activity)} label="See all" />}>
            <TransactionList items={transactions.slice(0, 3)} />
          </Group>
        </div>

        <div style={at(3)} className="mt-5 grid grid-cols-2 gap-3">
          <button type="button" onClick={() => navigate(routes.pots)} className="press flex flex-col justify-between gap-6 rounded-3xl bg-mint p-4 text-left text-brand-night">
            <span className="text-[13px] font-semibold">Savings pots</span>
            <span>
              <span className={hideBalance ? 'block text-[22px] font-semibold blur-[8px]' : 'block text-[22px] font-semibold'} aria-hidden={hideBalance}>{formatBalance(saved)}</span>
              <span className="text-[13px]">in {goals.length} {goals.length === 1 ? 'pot' : 'pots'}</span>
            </span>
          </button>
          <button type="button" aria-label="Your cards" onClick={() => navigate(routes.cards)} className="press flex flex-col justify-between rounded-3xl bg-surface p-4 text-left">
            <span className="text-[13px] font-semibold">Cards</span>
            {cards[0] && (
              <span aria-hidden className="pointer-events-none mt-3 block w-full">
                <span className="relative block aspect-[1.586] w-full overflow-hidden rounded-xl bg-[linear-gradient(135deg,var(--brand-night),var(--brand))]">
                  <span className="absolute bottom-2 left-2.5 text-[11px] font-semibold text-white">•••• {cards[0].last4}</span>
                  {cards[0].frozen && <span className="absolute inset-0 flex items-center justify-center bg-[#dbeeff]/80 text-[11px] font-semibold text-[#12365c]">Frozen</span>}
                </span>
              </span>
            )}
          </button>
        </div>

        <div style={at(4)}>
          <div className="mb-2 mt-5 flex min-h-8 items-center justify-between px-1">
            <h2 className="text-[15px] font-semibold">Pay again</h2>
            <More onClick={() => navigate(routes.savedPayments)} label="Manage" />
          </div>
          <div className="no-scrollbar -mx-4 flex gap-3 overflow-x-auto px-4">
            {savedPayments.map((p) => (
              <button key={p.id} type="button" onClick={() => navigate(routes.pay, { state: { recipient: p.number, label: p.label } })} className="press flex w-[76px] shrink-0 flex-col items-center gap-2">
                <Avatar name={p.label} className="size-14 bg-surface text-[15px]" />
                <span className="w-full truncate text-[12px] font-medium" title={formatUSPhoneDisplay(p.number)}>{p.label}</span>
              </button>
            ))}
            <button type="button" onClick={() => navigate(routes.savedPayments)} className="press flex w-[76px] shrink-0 flex-col items-center gap-2">
              <span className="flex size-14 items-center justify-center rounded-full border border-dashed border-ink-2/40"><Plus className="size-5" /></span>
              <span className="text-[12px] font-medium">Add</span>
            </button>
          </div>
        </div>

        <div style={at(5)}>
          <Group title="Yours">
            <Row icon={<Car className="size-[18px]" />} label="My cars" detail={`${cars.length} saved`} onClick={() => navigate(routes.cars)} />
            <Row icon={<Home className="size-[18px]" />} label="My houses" detail="Pay home bills" onClick={() => navigate(routes.houses)} />
            <Row icon={<Gift className="size-[18px]" />} label="Invite friends" detail={`${bonuses} coins earned`} onClick={() => navigate(routes.invite)} />
          </Group>
        </div>
      </div>
      
    </Screen>
  )
}

function More({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="press hit hit-tall rounded-full bg-sunken px-3.5 py-1.5 text-[13px] font-semibold">
      {label}
    </button>
  )
}
