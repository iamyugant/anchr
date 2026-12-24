import type { Category, PrototypeState, Scheduled, Transaction } from '@/prototype/PrototypeProvider'

export const round = (n: number) => Math.round(n * 100) / 100

const DAY = 86_400_000

/** Local calendar date as YYYY-MM-DD. */
export const isoDay = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
export const fromDay = (day: string) => new Date(`${day}T00:00:00`)
export const inDays = (n: number) => isoDay(new Date(Date.now() + n * DAY))
export const shortDay = (day: string) => fromDay(day).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })

export function nextDate(day: string, every: Scheduled['every']) {
  const d = fromDay(day)
  if (every === 'week') d.setDate(d.getDate() + 7)
  else {
    // The 31st of a month becomes the last day of a shorter one.
    const date = d.getDate()
    d.setDate(1)
    d.setMonth(d.getMonth() + 1)
    d.setDate(Math.min(date, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()))
  }
  return isoDay(d)
}

const thisMonth = (t: Transaction) => !!t.at && isoDay(new Date(t.at)).slice(0, 7) === isoDay().slice(0, 7)
const isSpend = (t: Transaction) => t.type === 'payment' || t.type === 'transfer'

export const monthSpend = (transactions: Transaction[], category: Category) =>
  round(transactions.filter((t) => thisMonth(t) && isSpend(t) && t.category === category).reduce((sum, t) => sum + t.amount, 0))

export const monthCardSpend = (transactions: Transaction[]) =>
  round(transactions.filter((t) => thisMonth(t) && t.type === 'payment').reduce((sum, t) => sum + t.amount, 0))

export const heldTotal = (s: Pick<PrototypeState, 'holds'>) => round(s.holds.reduce((sum, h) => sum + h.amount, 0))

/** What the balance can cover once waiting sends are counted. */
export const available = (s: Pick<PrototypeState, 'balance' | 'holds'>) => round(s.balance - heldTotal(s))

/** Scheduled money due within the next 30 days. */
export function upcomingTotal(scheduled: Scheduled[]) {
  const end = inDays(30)
  let total = 0
  for (const item of scheduled) for (let day = item.next; day <= end; day = nextDate(day, item.every)) total += item.amount
  return round(total)
}

export const safeToSpend = (s: Pick<PrototypeState, 'balance' | 'holds' | 'scheduled'>) => round(available(s) - upcomingTotal(s.scheduled))

/** Why the card would refuse a bill payment, if it would. */
export function cardBlock(s: Pick<PrototypeState, 'cards' | 'onlinePayments' | 'cardLimit' | 'transactions'>, amount: number) {
  if (s.cards[0]?.frozen) return 'Your card is frozen'
  if (!s.onlinePayments) return 'Online payments are off'
  if (s.cardLimit !== null && monthCardSpend(s.transactions) + amount > s.cardLimit) return 'Over your card limit'
  return null
}

/** Equal shares to the cent; the first people take the leftover pennies. */
export function splitShares(total: number, people: number) {
  const cents = Math.round(total * 100)
  return Array.from({ length: people }, (_, i) => (Math.floor(cents / people) + (i < cents % people ? 1 : 0)) / 100)
}

export function toCsv(transactions: Transaction[], nameOf: (t: Transaction) => string) {
  const cell = (value: string) => {
    // A leading = + - or @ would run as a formula in a spreadsheet.
    const safe = /^[=+\-@]/.test(value) ? `'${value}` : value
    return `"${safe.replace(/"/g, '""')}"`
  }
  const rows = transactions.map((t) => [
    t.at ? isoDay(new Date(t.at)) : t.date,
    nameOf(t),
    t.category ?? '',
    t.type,
    t.status,
    t.type === 'deposit' || t.type === 'request' ? t.amount.toFixed(2) : `-${t.amount.toFixed(2)}`,
    t.note ?? '',
  ])
  // Amounts stay numbers; everything else is quoted.
  return [['Date', 'Name', 'Category', 'Type', 'Status', 'Amount', 'Note'].join(','), ...rows.map((r) => r.map((v, i) => (i === 5 ? v : cell(v))).join(','))].join('\r\n')
}
