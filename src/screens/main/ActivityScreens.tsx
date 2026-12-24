import { toCsv } from '@/lib/finance'
import { downloadText } from '@/lib/download'
import { useState, type CSSProperties, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChartNoAxesColumn, Check, Download, PiggyBank, Plus, Search } from 'lucide-react'

import { useMounted } from '@/components/app/motion'
import { AmountDisplay, Keypad, TransactionList } from '@/components/app/money'
import { useBackState } from '@/lib/back'
import { categoryOf, dayLabel, nextAmount } from '@/lib/money'
import { Balance, Button, EmptyState, Field, Group, IconButton, Screen, Segmented, Sheet, Needed } from '@/components/app/ui'
import { routes } from '@/lib/routes'
import { formatBalance, usePrototype, type Goal, type Transaction } from '@/prototype/PrototypeProvider'
import { useToast } from '@/prototype/ToastProvider'

const filters = ['All', 'In', 'Out'] as const

export function ActivityScreen() {
  const navigate = useNavigate()
  const { transactions, savedPayments } = usePrototype()
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<(typeof filters)[number]>('All')

  const exportCsv = () =>
    downloadText('anchr-statement.csv', toCsv(transactions, (t) => savedPayments.find((p) => p.number === t.counterparty)?.label ?? t.counterparty), 'text/csv')

  const q = query.trim().toLowerCase()
  const shown = transactions.filter(
    (t) =>
      (filter === 'All' || (filter === 'In' ? t.type === 'deposit' : t.type === 'payment' || t.type === 'transfer')) &&
      (!q || `${t.counterparty} ${savedPayments.find((p) => p.number === t.counterparty)?.label ?? ''} ${categoryOf(t)} ${t.note ?? ''}`.toLowerCase().includes(q)),
  )
  const days = shown.reduce((map, t) => map.set(dayLabel(t), [...(map.get(dayLabel(t)) ?? []), t]), new Map<string, Transaction[]>())

  return (
    <Screen
      tabbed
      title="Activity"
      action={<IconButton label="Spending insights" onClick={() => navigate(routes.insights)}><ChartNoAxesColumn className="size-5" /></IconButton>}
    >
      <label className="flex h-12 items-center gap-2 rounded-2xl bg-surface px-4">
        <Search className="size-4 text-ink-2" aria-hidden />
        <input type="search" enterKeyHint="search" aria-label="Search activity" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search name, category or note" className="min-w-0 flex-1 bg-transparent text-[16px] outline-none" />
      </label>
      <button type="button" onClick={exportCsv} className="press hit mt-3 flex h-10 w-full items-center justify-center gap-2 rounded-full bg-sunken text-[13px] font-semibold"><Download className="size-4" /> Download statement</button>
      <div className="mt-3">
        <Segmented label="Filter transactions" options={filters} value={filter} onChange={setFilter} />
      </div>
      {shown.length === 0 ? (
        <EmptyState icon={<Search className="size-6" />} title="Nothing found" description="Try another search or filter." />
      ) : (
        [...days].map(([day, items]) => (
          <Group key={day} title={day}>
            <TransactionList items={items} />
          </Group>
        ))
      )}
    </Screen>
  )
}

export function InsightsScreen() {
  const navigate = useNavigate()
  const { transactions } = usePrototype()
  const mounted = useMounted()
  const spent = transactions.filter((t) => t.type === 'payment' || t.type === 'transfer')
  const total = spent.reduce((sum, t) => sum + t.amount, 0)
  const byCategory = [...spent.reduce((map, t) => map.set(categoryOf(t), (map.get(categoryOf(t)) ?? 0) + t.amount), new Map<string, number>())].sort((a, b) => b[1] - a[1])
  const top = byCategory[0]?.[1] ?? 1

  return (
    <Screen back title="Insights">
      {byCategory.length === 0 ? (
        <EmptyState icon={<ChartNoAxesColumn className="size-6" />} title="No spending yet" description="Payments and transfers are grouped here." />
      ) : (
        <>
          <div className="on-dark rounded-[32px] bg-brand-night p-6 text-white">
            <p className="text-[14px] text-white/70">Spent across {spent.length} transactions</p>
            <Balance value={total} className="mt-1 text-[40px] font-semibold tracking-tight" />
          </div>
          <Button tone="quiet" className="mt-4" onClick={() => navigate(routes.budgets)}>Set monthly budgets</Button>
          <Group title="By category">
            <ul className="space-y-4 p-4">
              {byCategory.map(([category, amount], i) => (
                <li key={category}>
                  <div className="flex justify-between text-[14px] font-medium">
                    <span>{category}</span>
                    <span>{formatBalance(amount)}</span>
                  </div>
                  <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-canvas">
                    <div
                      className="h-full origin-left rounded-full bg-brand transition-transform duration-700 ease-[var(--ease-out)]"
                      style={{ transform: `scaleX(${mounted ? amount / top : 0})`, transitionDelay: `${i * 60}ms` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          </Group>
        </>
      )}
    </Screen>
  )
}

export function PotsScreen() {
  const { goals, balance, addGoal, moveToGoal, roundUpGoal, setPreference } = usePrototype()
  const { toast } = useToast()
  const mounted = useMounted()
  const [active, setActive, closePot] = useBackState<string>('pot')
  const [creating, setCreating, closeCreating] = useBackState<boolean>('newPot')
  const [mode, setMode] = useState<'Add' | 'Take out'>('Add')
  const [amount, setAmount] = useState('')
  const [name, setName] = useState('')
  const [target, setTarget] = useState('')
  const [last, setLast] = useState<Goal | null>(null)
  const goal = goals.find((g) => g.id === active)
  if (goal && goal !== last) setLast(goal)

  const value = Number(amount)
  const limit = mode === 'Add' ? balance : (last?.saved ?? 0)

  const move = () => {
    if (!goal || !moveToGoal(goal.id, mode === 'Add' ? value : -value)) return
    toast(`${formatBalance(value)} ${mode === 'Add' ? 'added to' : 'taken from'} ${goal.name}`, 'success')
    closePot()
  }
  const create = (e: FormEvent) => {
    e.preventDefault()
    if (!name.trim() || !(Number(target) > 0)) return
    addGoal(name.trim(), Number(target))
    closeCreating()
    setName('')
    setTarget('')
  }

  return (
    <Screen back title="Savings pots" action={<IconButton label="New pot" onClick={() => setCreating(true)}><Plus className="size-5" /></IconButton>}>
      {goals.length === 0 && <EmptyState icon={<PiggyBank className="size-6" />} title="No pots yet" description="Set money aside for something you want." />}
      <div className="stagger space-y-3">
        {goals.map((g, i) => (
          <button
            key={g.id}
            type="button"
            style={{ '--i': i } as CSSProperties}
            onClick={() => {
              setActive(g.id)
              setAmount('')
              setMode('Add')
            }}
            className="press block w-full rounded-3xl bg-surface p-5 text-left"
          >
            <span className="flex items-baseline justify-between gap-3">
              <span className="min-w-0 truncate text-[16px] font-semibold">{g.name}</span>
              <span className="text-[13px] text-ink-2">{Math.min(100, Math.round((g.saved / g.target) * 100))}%</span>
            </span>
            <Balance value={g.saved} className="mt-2 text-[28px] font-semibold tracking-tight" />
            <span className="mt-3 block h-2.5 overflow-hidden rounded-full bg-canvas">
              <span className="block h-full origin-left rounded-full bg-brand transition-transform duration-700 ease-[var(--ease-out)]" style={{ transform: `scaleX(${mounted ? Math.min(1, g.saved / g.target) : 0})` }} />
            </span>
            <span className="mt-2 block text-[13px] text-ink-2">of {formatBalance(g.target)}</span>
          </button>
        ))}
      </div>

      {goals.length > 0 && (
        <Group title="Round-ups">
          <p className="px-4 pt-3 text-[13px] text-ink-2">Each payment rounds up to the next dollar. The change goes to a pot.</p>
          {[{ id: null, name: 'Off' }, ...goals].map((g) => (
            <button key={g.id ?? 'off'} type="button" aria-pressed={roundUpGoal === g.id} aria-label={g.id ? `Round up into ${g.name}` : 'Round-ups off'} onClick={() => setPreference('roundUpGoal', g.id)} className="flex min-h-12 w-full items-center justify-between gap-3 px-4 py-2 text-left text-[15px] font-medium active:bg-sunken">
              <span className="min-w-0 truncate">{g.name}</span>
              {roundUpGoal === g.id && <Check className="pop size-5 text-brand" />}
            </button>
          ))}
        </Group>
      )}

      <Sheet open={!!goal} onClose={closePot} title={last?.name ?? 'Pot'}>
        <Segmented label="Direction" options={['Add', 'Take out'] as const} value={mode} onChange={setMode} />
        <div className="mt-4">
          <AmountDisplay amount={amount} error={value > limit} />
          <p className="mb-2 text-center text-[13px] text-ink-2">{formatBalance(limit)} {mode === 'Add' ? 'in your balance' : 'in this pot'}</p>
        </div>
        {goal && <Keypad onKey={(k) => setAmount((a) => nextAmount(a, k))} />}
        <Button className="mt-3" disabled={!(value > 0) || value > limit} onClick={move}>{mode === 'Add' ? 'Add to pot' : 'Take out'}</Button>
      </Sheet>

      <Sheet open={!!creating} onClose={closeCreating} title="New pot">
        <form onSubmit={create} className="space-y-4">
          <Field label="Name" value={name} onChange={(e) => setName(e.target.value)} placeholder="New bike" maxLength={32} />
          <Field label="Target in dollars" value={target} onChange={(e) => setTarget(e.target.value.replace(/\D/g, '').slice(0, 6))} inputMode="numeric" placeholder="600" />
          <Needed items={[!name.trim() && 'a name', !(Number(target) > 0) && 'a target']} />
          <Button type="submit" disabled={!name.trim() || !(Number(target) > 0)}>Create pot</Button>
        </form>
      </Sheet>
    </Screen>
  )
}
