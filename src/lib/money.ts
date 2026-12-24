import { formatBalance, type Transaction } from '@/prototype/PrototypeProvider'

export const categoryOf = (t: Transaction) => t.category ?? (t.type === 'deposit' ? 'Income' : t.type === 'payment' ? 'Bills' : 'Transfers')

export function dayLabel(t: Transaction) {
  if (!t.at) return t.date
  const then = new Date(t.at)
  const days = Math.round((new Date().setHours(0, 0, 0, 0) - new Date(t.at).setHours(0, 0, 0, 0)) / 86_400_000)
  if (days === 0) return 'Today'
  if (days === 1) return 'Yesterday'
  return then.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

export const signedAmount = (t: Transaction) =>
  t.type === 'deposit' ? `+${formatBalance(t.amount)}` : t.type === 'request' ? formatBalance(t.amount) : `-${formatBalance(t.amount)}`

/** Turns a key press into the next amount string: up to 6 digits and 2 decimals. */
export function nextAmount(current: string, key: string) {
  if (key === 'del') return current.slice(0, -1)
  if (key === '.') return current.includes('.') ? current : `${current || '0'}.`
  const [whole, decimals] = current.split('.')
  if (decimals !== undefined) return decimals.length >= 2 ? current : current + key
  if (whole === '0') return key
  return whole.length >= 6 ? current : current + key
}
