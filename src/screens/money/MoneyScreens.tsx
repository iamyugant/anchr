import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { CalendarClock, Check, Plus, Trash2 } from 'lucide-react'

import { AmountDisplay, Keypad } from '@/components/app/money'
import { Avatar, Button, EmptyState, Field, Group, IconButton, Row, Screen, Segmented, Sheet, Toggle, Needed } from '@/components/app/ui'
import { useBack, useBackState } from '@/lib/back'
import { available, cardBlock, inDays, monthSpend, round, safeToSpend, shortDay, splitShares } from '@/lib/finance'
import { nextAmount } from '@/lib/money'
import { routes } from '@/lib/routes'
import { cn } from '@/lib/utils'
import { formatBalance, usePrototype, type Category } from '@/prototype/PrototypeProvider'
import { useToast } from '@/prototype/ToastProvider'

const spendCategories: Category[] = ['Groceries', 'Dining', 'Transport', 'Shopping', 'Bills', 'Transfers']

export function SplitScreen() {
  const navigate = useNavigate()
  const back = useBack()
  const { savedPayments, requestMoney } = usePrototype()
  const { toast } = useToast()
  const [amount, setAmount] = useState('')
  const [chosen, setChosen] = useState<string[]>([])
  const [includeMe, setIncludeMe] = useState(true)

  const total = Number(amount)
  const shares = chosen.length ? splitShares(total, chosen.length + (includeMe ? 1 : 0)) : []
  const ready = total > 0 && chosen.length > 0 && shares[shares.length - 1] > 0

  const send = () => {
    chosen.forEach((id, i) => {
      const person = savedPayments.find((p) => p.id === id)
      if (person) requestMoney(shares[i], person.number, 'Split bill')
    })
    toast(`${chosen.length} ${chosen.length === 1 ? 'request' : 'requests'} sent`, 'success')
    back()
  }

  return (
    <Screen back title="Split a bill" footer={<Button disabled={!ready} onClick={send}>Request shares</Button>}>
      <AmountDisplay amount={amount} />
      <p className="mb-3 text-center text-[14px] text-ink-2">{ready ? `${formatBalance(shares[0])} each` : 'Enter the total and pick people'}</p>
      <Keypad onKey={(k) => setAmount((a) => nextAmount(a, k))} />
      <Group title="Split with" action={<button type="button" onClick={() => navigate(routes.savedPayments)} className="press hit hit-tall rounded-full bg-sunken px-3.5 py-1.5 text-[13px] font-semibold">Add people</button>}>
        {savedPayments.map((p) => {
          const index = chosen.indexOf(p.id)
          return (
            <button key={p.id} type="button" aria-pressed={index >= 0} onClick={() => setChosen((c) => (index >= 0 ? c.filter((x) => x !== p.id) : [...c, p.id]))} className="flex min-h-16 w-full items-center gap-3 px-4 py-3 text-left active:bg-sunken">
              <Avatar name={p.label} />
              <span className="min-w-0 flex-1 truncate text-[15px] font-medium">{p.label}</span>
              {ready && index >= 0 && <span className="text-[14px] text-ink-2">{formatBalance(shares[index])}</span>}
              <span className={cn('flex size-6 items-center justify-center rounded-full border transition-colors', index >= 0 ? 'border-brand bg-brand text-white' : 'border-ink-2/40')}>
                {index >= 0 && <Check className="pop size-4" />}
              </span>
            </button>
          )
        })}
        <label className="cursor-pointer flex min-h-16 items-center justify-between px-4 py-3">
          <span className="text-[15px] font-medium">Include my share</span>
          <Toggle label="Include my share" checked={includeMe} onChange={() => setIncludeMe((v) => !v)} />
        </label>
      </Group>
    </Screen>
  )
}

export function ScheduledScreen() {
  const { scheduled, addScheduled, removeScheduled, runScheduled } = usePrototype()
  const { toast } = useToast()
  const [adding, openAdding, closeAdding] = useBackState<boolean>('adding')
  const [name, setName] = useState('')
  const [amount, setAmount] = useState('')
  const [every, setEvery] = useState<'Monthly' | 'Weekly'>('Monthly')
  const [first, setFirst] = useState(() => inDays(7))
  const sorted = [...scheduled].sort((a, b) => a.next.localeCompare(b.next))
  const valid = !!name.trim() && Number(amount) > 0 && !!first

  const save = (e: FormEvent) => {
    e.preventDefault()
    if (!valid) return
    addScheduled({ name: name.trim(), amount: round(Number(amount)), every: every === 'Weekly' ? 'week' : 'month', next: first })
    toast('Scheduled', 'success')
    closeAdding()
    setName('')
    setAmount('')
  }

  return (
    <Screen
      back
      title="Scheduled"
      action={<IconButton label="Schedule a payment" onClick={() => openAdding(true)}><Plus className="size-5" /></IconButton>}
      footer={
        sorted[0] && (
          <Button
            tone="quiet"
            onClick={() => {
              const paid = runScheduled(sorted[0].id)
              if (paid.length) toast(`${paid[0].counterparty} paid early`, 'success')
              else toast('Could not pay. Check your balance and card.', 'error')
            }}
          >
            Demo: pay the next one now
          </Button>
        )
      }
    >
      {sorted.length === 0 ? (
        <EmptyState icon={<CalendarClock className="size-6" />} title="Nothing scheduled" description="Tap + to add rent or a bill." />
      ) : (
        <Group className="mt-0">
          {sorted.map((item) => (
            <div key={item.id} className="flex items-center pr-3">
              <div className="min-w-0 flex-1">
                <Row icon={<Avatar name={item.name} />} label={item.name} detail={`${item.next < inDays(0) ? 'Overdue since' : item.every === 'week' ? 'Weekly, next' : 'Monthly, next'} ${shortDay(item.next)}`} value={formatBalance(item.amount)} />
              </div>
              <IconButton label={`Cancel ${item.name}`} className="bg-canvas text-ink-2" onClick={() => window.confirm(`Stop paying ${item.name}?`) && removeScheduled(item.id)}><Trash2 className="size-4" /></IconButton>
            </div>
          ))}
        </Group>
      )}
      <Sheet open={!!adding} onClose={closeAdding} title="Schedule a payment">
        <form onSubmit={save} className="space-y-4">
          <Field label="Pay to" value={name} onChange={(e) => setName(e.target.value)} placeholder="Electricity" autoCapitalize="words" maxLength={32} />
          <Field label="Amount in dollars" value={amount} onChange={(e) => setAmount(e.target.value.replace(/[^\d.]/g, '').match(/^\d{0,6}(\.\d{0,2})?/)?.[0] ?? '')} inputMode="decimal" placeholder="60" />
          <Field label="First payment" type="date" value={first} min={inDays(1)} onChange={(e) => setFirst(e.target.value)} />
          <Segmented label="How often" options={['Monthly', 'Weekly'] as const} value={every} onChange={setEvery} />
          <Needed items={[!name.trim() && 'who to pay', !(Number(amount) > 0) && 'an amount', !first && 'a first date']} />
          <Button type="submit" disabled={!valid}>Schedule</Button>
        </form>
      </Sheet>
    </Screen>
  )
}

export function BudgetsScreen() {
  const { budgets, transactions, setBudget } = usePrototype()
  const [editing, openEditing, closeEditing] = useBackState<Category>('budget')
  const [draft, setDraft] = useState('')

  return (
    <Screen back title="Budgets">
      <p className="px-1 text-[14px] text-ink-2">This month. Tap a category to set its limit.</p>
      <Group>
        {spendCategories.map((category) => {
          const spent = monthSpend(transactions, category)
          const limit = budgets[category]
          const ratio = limit ? spent / limit : 0
          return (
            <button key={category} type="button" onClick={() => { setDraft(limit ? String(limit) : ''); openEditing(category) }} className="block w-full px-4 py-3 text-left active:bg-sunken">
              <span className="flex justify-between gap-3 text-[15px] font-medium">
                <span>{category}</span>
                <span className={ratio > 1 ? 'text-neg' : ''}>{formatBalance(spent)}{limit ? ` of ${formatBalance(limit)}` : ''}</span>
              </span>
              {limit ? (
                <>
                  <span className="mt-2 block h-2.5 overflow-hidden rounded-full bg-canvas">
                    <span className={cn('block h-full origin-left rounded-full transition-transform duration-500 ease-[var(--ease-out)]', ratio > 1 ? 'bg-neg' : ratio >= 0.8 ? 'bg-warn' : 'bg-brand')} style={{ transform: `scaleX(${Math.min(1, ratio)})` }} />
                  </span>
                  {ratio >= 0.8 && <span className={cn('mt-1 block text-[13px] font-medium', ratio > 1 ? 'text-neg' : 'text-warn')}>{ratio > 1 ? `${formatBalance(spent - limit)} over` : 'Close to your limit'}</span>}
                </>
              ) : (
                <span className="mt-1 block text-[13px] text-ink-2">No limit set</span>
              )}
            </button>
          )
        })}
      </Group>
      <Sheet open={!!editing} onClose={closeEditing} title={`${editing ?? ''} budget`}>
        <AmountDisplay amount={draft} />
        <Keypad decimal={false} onKey={(k) => setDraft((a) => nextAmount(a, k))} />
        <Button className="mt-3" disabled={!(Number(draft) > 0)} onClick={() => { setBudget(editing!, Number(draft)); closeEditing() }}>Set limit</Button>
        {editing && budgets[editing] && <Button tone="danger" className="mt-2" onClick={() => { setBudget(editing, null); closeEditing() }}>Remove limit</Button>}
      </Sheet>
    </Screen>
  )
}

export function AffordScreen() {
  const state = usePrototype()
  const [amount, setAmount] = useState('')
  const [category, setCategory] = useState<Category>('Shopping')
  const price = Number(amount)
  const safe = safeToSpend(state)
  const after = round(safe - price)
  const limit = state.budgets[category]
  const budgetAfter = limit === undefined ? null : round(limit - monthSpend(state.transactions, category) - price)
  const blocked = price > 0 ? cardBlock(state, price) : null

  const verdict = !(price > 0)
    ? null
    : price > available(state)
      ? { word: 'Not yet', tone: 'text-neg', why: 'It is more than your balance.' }
      : after < 0
        ? { word: 'Risky', tone: 'text-neg', why: `It eats into payments due this month by ${formatBalance(-after)}.` }
        : (budgetAfter !== null && budgetAfter < 0) || after < safe * 0.2
          ? { word: 'Tight', tone: 'text-warn', why: budgetAfter !== null && budgetAfter < 0 ? `It puts ${category} ${formatBalance(-budgetAfter)} over budget.` : 'It leaves little for the rest of the month.' }
          : { word: 'Yes', tone: 'text-pos', why: 'Your scheduled payments stay covered.' }

  return (
    <Screen back title="Can I afford it?">
      <AmountDisplay amount={amount} />
      <div aria-live="polite" className="min-h-[72px] text-center">
        {verdict ? (
          <div key={verdict.word} className="pop">
            <p className={cn('text-[28px] font-semibold tracking-tight', verdict.tone)}>{verdict.word}</p>
            <p className="text-[14px] text-ink-2">{verdict.why}</p>
          </div>
        ) : (
          <p className="pt-3 text-[14px] text-ink-2">Type a price to see what it changes.</p>
        )}
      </div>
      <div className="my-3 flex flex-wrap justify-center gap-x-2 gap-y-3">
        {spendCategories.map((c) => (
          <button key={c} type="button" aria-pressed={c === category} onClick={() => setCategory(c)} className={cn('press hit hit-y shrink-0 rounded-full px-4 py-2 text-[13px] font-semibold', c === category ? 'bg-brand text-white' : 'bg-surface')}>{c}</button>
        ))}
      </div>
      <Keypad onKey={(k) => setAmount((a) => nextAmount(a, k))} />
      <Group>
        <Row label="Safe to spend now" value={formatBalance(safe)} />
        {price > 0 && <Row label="After buying it" value={formatBalance(after)} />}
        {budgetAfter !== null && <Row label={`${category} budget left`} value={formatBalance(budgetAfter)} />}
        {blocked && <Row label="By card" value={<span className="text-neg">{blocked}</span>} />}
      </Group>
    </Screen>
  )
}
