import { available, cardBlock, inDays, isoDay, nextDate, round } from '@/lib/finance'
import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from 'react'

export type Category = 'Groceries' | 'Dining' | 'Transport' | 'Bills' | 'Shopping' | 'Transfers' | 'Income'

export type Transaction = {
  id: string
  type: 'payment' | 'transfer' | 'request' | 'deposit'
  amount: number
  counterparty: string
  date: string
  status: 'completed' | 'pending'
  category?: Category
  note?: string
  at?: string
}

export type PendingRequest = { id: string; from: string; amount: number; status: string }
export type Goal = { id: string; name: string; saved: number; target: number }

export type Scheduled = { id: string; name: string; amount: number; every: 'week' | 'month'; next: string }
export type Hold = { id: string; amount: number; recipient: string; type: 'payment' | 'transfer'; note?: string; releaseAt: number; request?: PendingRequest }
export type SendResult = { status: 'sent'; tx: Transaction } | { status: 'held'; hold: Hold } | null

export type PrototypeState = {
  theme: 'system' | 'light' | 'dark'
  scheduled: Scheduled[]
  budgets: Partial<Record<Category, number>>
  /** Pot that collects spare change, if any. */
  roundUpGoal: string | null
  cardLimit: number | null
  onlinePayments: boolean
  /** Sends of this much or more wait before they leave. */
  anchorOver: number | null
  anchorSeconds: number
  holds: Hold[]
  passkey: string | null
  hasSeenWalkthrough: boolean
  hasAccount: boolean
  isAuthenticated: boolean
  pin: string
  phone: string
  name: string
  hideBalance: boolean
  silentMode: boolean
  silentUntil: string | null
  balance: number
  bonuses: number
  cars: { id: string; name: string; plate: string }[]
  houses: { id: string; name: string; address: string }[]
  savedPayments: { id: string; label: string; number: string; provider: string }[]
  cards: { id: string; last4: string; holder: string; expires: string; balance: number; frozen?: boolean }[]
  sessions: { id: string; device: string; location: string; active: boolean; time?: string }[]
  transactions: Transaction[]
  pendingRequests: PendingRequest[]
  goals: Goal[]
}

type PrototypeActions = {
  completeWalkthrough: () => void
  signIn: (phone?: string) => void
  signOut: () => void
  setPin: (pin: string) => void
  verifyPin: (pin: string) => boolean
  setName: (name: string) => void
  setPhone: (phone: string) => void
  toggleHideBalance: () => void
  toggleSilentMode: (until?: Date) => void
  addCar: (car: Omit<PrototypeState['cars'][0], 'id'>) => void
  addSavedPayment: (payment: Omit<PrototypeState['savedPayments'][0], 'id'>) => void
  removeSavedPayment: (id: string) => void
  addCard: (card: Omit<PrototypeState['cards'][0], 'id' | 'balance'>) => void
  toggleFreeze: (id: string) => void
  setCardHolder: (id: string, holder: string) => void
  sendMoney: (amount: number, recipient: string, type: 'payment' | 'transfer', note?: string) => SendResult
  setPreference: <K extends Preference>(key: K, value: PrototypeState[K]) => void
  setBudget: (category: Category, amount: number | null) => void
  addScheduled: (item: Omit<Scheduled, 'id'>) => void
  removeScheduled: (id: string) => void
  /** Pays what has fallen due; returns what went out. `early` pays one item before its date. */
  runScheduled: (early?: string) => Transaction[]
  releaseHolds: () => Transaction[]
  cancelHold: (id: string) => void
  requestMoney: (amount: number, recipient: string, note?: string) => Transaction
  acceptPending: (id: string) => 'sent' | 'held' | null
  declinePending: (id: string) => void
  addGoal: (name: string, target: number) => void
  /** Positive moves money from the balance into the pot, negative takes it back. */
  moveToGoal: (id: string, amount: number) => boolean
  terminateSession: (id: string) => void
  inviteFriend: () => void
}

type Preference = 'theme' | 'roundUpGoal' | 'cardLimit' | 'onlinePayments' | 'anchorOver' | 'anchorSeconds' | 'passkey'

const STORAGE_KEY = 'anchr-prototype'

const seed = (
  id: string,
  type: Transaction['type'],
  amount: number,
  counterparty: string,
  daysAgo: number,
  category: Category,
): Transaction => {
  const now = new Date()
  // Kept inside this month, so budgets have something to show on a fresh start.
  const at = new Date(Math.max(new Date(now.getFullYear(), now.getMonth(), 1, 12).getTime(), now.getTime() - daysAgo * 86_400_000))
  return { id, type, amount, counterparty, date: at.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }), at: at.toISOString(), category, status: 'completed' }
}

const defaultState: PrototypeState = {
  theme: 'system',
  scheduled: [
    { id: 's1', name: 'Verizon', amount: 89.99, every: 'month', next: inDays(3) },
    { id: 's2', name: 'Rent', amount: 950, every: 'month', next: inDays(9) },
  ],
  budgets: { Groceries: 300, Dining: 60, Shopping: 150 },
  roundUpGoal: null,
  cardLimit: null,
  onlinePayments: true,
  anchorOver: 500,
  anchorSeconds: 60,
  holds: [],
  passkey: null,
  hasSeenWalkthrough: false,
  hasAccount: false,
  isAuthenticated: false,
  pin: '1234',
  phone: '',
  name: 'Jordan Reyes',
  hideBalance: false,
  silentMode: false,
  silentUntil: null,
  balance: 2400,
  bonuses: 0,
  cars: [
    { id: '1', name: 'Toyota Camry', plate: 'CA 8ABC123' },
    { id: '2', name: 'Honda Civic', plate: 'CA 7XYZ456' },
  ],
  houses: [
    { id: '1', name: 'Home', address: '742 Evergreen Terrace, Springfield' },
    { id: '2', name: 'Apartment', address: '221B Baker Street, New York' },
  ],
  savedPayments: [
    { id: '1', label: 'Verizon', number: '+1 (555) 234-5678', provider: 'verizon' },
    { id: '2', label: 'AT&T', number: '+1 (555) 876-5432', provider: 'att' },
    { id: '3', label: 'T-Mobile', number: '+1 (555) 901-2345', provider: 'tmobile' },
  ],
  cards: [{ id: '1', last4: '4782', holder: 'JORDAN REYES', expires: '09/28', balance: 2400 }],
  sessions: [
    { id: '1', device: 'iPhone iOS 17.2', location: '192.168.1.42, San Francisco, CA', active: true },
    { id: '2', device: 'MacBook Safari', location: '192.168.1.42, San Francisco, CA', active: false, time: '09:35' },
  ],
  transactions: [
    seed('t1', 'deposit', 3200, 'Direct deposit', 1, 'Income'),
    seed('t2', 'payment', 45.99, 'Whole Foods', 2, 'Groceries'),
    seed('t3', 'payment', 18.5, 'Blue Bottle Coffee', 3, 'Dining'),
    seed('t4', 'payment', 62.4, 'Shell', 4, 'Transport'),
    seed('t5', 'payment', 89.99, 'Verizon', 6, 'Bills'),
    seed('t6', 'payment', 134.2, 'Target', 8, 'Shopping'),
  ],
  pendingRequests: [
    { id: '1', from: 'Alex K.', amount: 150, status: 'Waiting' },
    { id: '2', from: 'Maria S.', amount: 75, status: 'Waiting' },
  ],
  goals: [
    { id: '1', name: 'Trip to Lisbon', saved: 420, target: 1500 },
    { id: '2', name: 'Emergency fund', saved: 800, target: 2000 },
  ],
}

function loadState(): PrototypeState {
  try {
    const saved = localStorage.getItem(STORAGE_KEY) ?? sessionStorage.getItem('fintech-prototype')
    if (saved) return { ...defaultState, ...JSON.parse(saved) }
  } catch {
    // Blocked storage or unreadable data: start fresh.
  }
  return defaultState
}

const withBalance = (s: PrototypeState, balance: number): PrototypeState => ({
  ...s,
  balance: round(balance),
  cards: s.cards.map((c) => ({ ...c, balance: round(balance) })),
})

/** Takes money out, records it, and drops any spare change into the chosen pot. */
function spend(s: PrototypeState, tx: Transaction): PrototypeState {
  const paid = withBalance(s, s.balance - tx.amount)
  const change = round(Math.ceil(tx.amount) - tx.amount)
  const pot = change > 0 && change <= available(paid) ? s.goals.find((g) => g.id === s.roundUpGoal) : undefined
  return {
    ...(pot ? withBalance(paid, paid.balance - change) : paid),
    goals: pot ? s.goals.map((g) => (g.id === pot.id ? { ...g, saved: round(g.saved + change) } : g)) : s.goals,
    transactions: [tx, ...s.transactions],
  }
}

let serial = 0
const newId = () => `${Date.now()}-${serial++}`

const PrototypeContext = createContext<(PrototypeState & PrototypeActions) | null>(null)

export function PrototypeProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PrototypeState>(loadState)
  // Actions read from the ref, so two calls in one handler do not overwrite each other.
  const ref = useRef(state)

  const update = useCallback((fn: (s: PrototypeState) => PrototypeState) => {
    const next = fn(ref.current)
    ref.current = next
    setState(next)
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    } catch {
      // Quota or private mode: keep the in-memory state.
    }
  }, [])

  const actions = useMemo<PrototypeActions>(() => {
    const newTx = (t: Omit<Transaction, 'id' | 'date' | 'at'>): Transaction => ({
      ...t,
      id: newId(),
      date: 'Today',
      at: new Date().toISOString(),
    })
    return {
      completeWalkthrough: () => update((s) => ({ ...s, hasSeenWalkthrough: true })),
      signIn: (phone) =>
        update((s) => ({ ...s, isAuthenticated: true, hasAccount: true, phone: phone || s.phone })),
      signOut: () => update((s) => ({ ...s, isAuthenticated: false })),
      setPin: (pin) => update((s) => ({ ...s, pin })),
      verifyPin: (pin) => pin === ref.current.pin,
      setName: (name) => update((s) => ({ ...s, name })),
      setPhone: (phone) => update((s) => ({ ...s, phone })),
      toggleHideBalance: () => update((s) => ({ ...s, hideBalance: !s.hideBalance })),
      toggleSilentMode: (until) =>
        update((s) => ({ ...s, silentMode: !s.silentMode, silentUntil: until?.toISOString() ?? null })),
      addCar: (car) => update((s) => ({ ...s, cars: [...s.cars, { ...car, id: String(Date.now()) }] })),
      addSavedPayment: (p) =>
        update((s) => ({ ...s, savedPayments: [...s.savedPayments, { ...p, id: String(Date.now()) }] })),
      removeSavedPayment: (id) =>
        update((s) => ({ ...s, savedPayments: s.savedPayments.filter((p) => p.id !== id) })),
      addCard: (card) =>
        update((s) => ({ ...s, cards: [...s.cards, { ...card, id: String(Date.now()), balance: s.balance }] })),
      setCardHolder: (id, holder) =>
        update((s) => ({ ...s, cards: s.cards.map((c) => (c.id === id ? { ...c, holder } : c)) })),
      toggleFreeze: (id) =>
        update((s) => ({ ...s, cards: s.cards.map((c) => (c.id === id ? { ...c, frozen: !c.frozen } : c)) })),
      sendMoney: (amount, recipient, type, note) => {
        const now = ref.current
        if (!(amount > 0) || amount > available(now)) return null
        if (now.anchorOver !== null && amount >= now.anchorOver) {
          const hold: Hold = { id: newId(), amount, recipient, type, note, releaseAt: Date.now() + now.anchorSeconds * 1000 }
          update((s) => ({ ...s, holds: [...s.holds, hold] }))
          return { status: 'held', hold }
        }
        const tx = newTx({ type, amount, counterparty: recipient, note, status: 'completed', category: type === 'payment' ? 'Bills' : 'Transfers' })
        update((s) => spend(s, tx))
        return { status: 'sent', tx }
      },
      releaseHolds: () => {
        const due = ref.current.holds.filter((h) => h.releaseAt <= Date.now())
        return due.map((h) => {
          const tx = newTx({ type: h.type, amount: h.amount, counterparty: h.recipient, note: h.note, status: 'completed', category: h.type === 'payment' ? 'Bills' : 'Transfers' })
          update((s) => spend({ ...s, holds: s.holds.filter((x) => x.id !== h.id) }, tx))
          return tx
        })
      },
      cancelHold: (id) =>
        update((s) => {
          const request = s.holds.find((h) => h.id === id)?.request
          // A cancelled payment leaves the request waiting again.
          return { ...s, holds: s.holds.filter((h) => h.id !== id), pendingRequests: request ? [request, ...s.pendingRequests] : s.pendingRequests }
        }),
      runScheduled: (early) => {
        const paid: Transaction[] = []
        const today = isoDay()
        for (const { id } of ref.current.scheduled) {
          for (;;) {
            const item = ref.current.scheduled.find((x) => x.id === id)!
            const due = item.next <= today || (early === id && !paid.some((t) => t.counterparty === item.name))
            // Left overdue when the money or the card cannot cover it.
            if (!due || item.amount > available(ref.current) || cardBlock(ref.current, item.amount)) break
            const tx = newTx({ type: 'payment', amount: item.amount, counterparty: item.name, note: 'Scheduled', status: 'completed', category: 'Bills' })
            update((s) => ({
              ...spend(s, tx),
              scheduled: s.scheduled.map((x) => (x.id === id ? { ...x, next: nextDate(x.next, x.every) } : x)),
            }))
            paid.push(tx)
          }
        }
        return paid
      },
      addScheduled: (item) => update((s) => ({ ...s, scheduled: [...s.scheduled, { ...item, id: newId() }] })),
      removeScheduled: (id) => update((s) => ({ ...s, scheduled: s.scheduled.filter((x) => x.id !== id) })),
      setBudget: (category, amount) => update((s) => ({ ...s, budgets: { ...s.budgets, [category]: amount ?? undefined } })),
      setPreference: (key, value) => update((s) => ({ ...s, [key]: value })),
      requestMoney: (amount, recipient, note) => {
        const tx = newTx({ type: 'request', amount, counterparty: recipient, note, status: 'pending', category: 'Transfers' })
        update((s) => ({ ...s, transactions: [tx, ...s.transactions] }))
        return tx
      },
      // A pending request is someone asking you for money, so accepting it pays them.
      acceptPending: (id) => {
        const now = ref.current
        const req = now.pendingRequests.find((p) => p.id === id)
        if (!req || req.amount > available(now)) return null
        const rest = (s: PrototypeState) => ({ ...s, pendingRequests: s.pendingRequests.filter((p) => p.id !== id) })
        if (now.anchorOver !== null && req.amount >= now.anchorOver) {
          const hold: Hold = { id: newId(), amount: req.amount, recipient: req.from, type: 'transfer', releaseAt: Date.now() + now.anchorSeconds * 1000, request: req }
          update((s) => ({ ...rest(s), holds: [...s.holds, hold] }))
          return 'held'
        }
        const tx = newTx({ type: 'transfer', amount: req.amount, counterparty: req.from, status: 'completed', category: 'Transfers' })
        update((s) => spend(rest(s), tx))
        return 'sent'
      },
      declinePending: (id) =>
        update((s) => ({ ...s, pendingRequests: s.pendingRequests.filter((p) => p.id !== id) })),
      addGoal: (name, target) =>
        update((s) => ({ ...s, goals: [...s.goals, { id: String(Date.now()), name, target, saved: 0 }] })),
      moveToGoal: (id, amount) => {
        const goal = ref.current.goals.find((g) => g.id === id)
        if (!goal || !amount || amount > available(ref.current) || -amount > goal.saved) return false
        update((s) => ({
          ...withBalance(s, s.balance - amount),
          goals: s.goals.map((g) => (g.id === id ? { ...g, saved: round(g.saved + amount) } : g)),
        }))
        return true
      },
      terminateSession: (id) => update((s) => ({ ...s, sessions: s.sessions.filter((x) => x.id !== id) })),
      inviteFriend: () => update((s) => ({ ...s, bonuses: s.bonuses + 100 })),
    }
  }, [update])

  const value = useMemo(() => ({ ...state, ...actions }), [state, actions])
  return <PrototypeContext.Provider value={value}>{children}</PrototypeContext.Provider>
}

export function usePrototype() {
  const ctx = useContext(PrototypeContext)
  if (!ctx) throw new Error('usePrototype must be used within PrototypeProvider')
  return ctx
}

export function formatBalance(amount: number) {
  return `${amount < 0 ? '-' : ''}$${Math.abs(amount).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}
