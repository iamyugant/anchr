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

type PrototypeState = {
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
  sendMoney: (amount: number, recipient: string, type: 'payment' | 'transfer', note?: string) => Transaction | null
  requestMoney: (amount: number, recipient: string, note?: string) => Transaction
  acceptPending: (id: string) => void
  declinePending: (id: string) => void
  addGoal: (name: string, target: number) => void
  /** Positive moves money from the balance into the pot, negative takes it back. */
  moveToGoal: (id: string, amount: number) => boolean
  terminateSession: (id: string) => void
  inviteFriend: () => void
}

const STORAGE_KEY = 'anchr-prototype'

const seed = (
  id: string,
  type: Transaction['type'],
  amount: number,
  counterparty: string,
  date: string,
  category: Category,
): Transaction => ({ id, type, amount, counterparty, date, category, status: 'completed' })

const defaultState: PrototypeState = {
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
    seed('t1', 'deposit', 3200, 'Direct deposit', 'Mar 1', 'Income'),
    seed('t2', 'payment', 45.99, 'Whole Foods', 'Feb 28', 'Groceries'),
    seed('t3', 'payment', 18.5, 'Blue Bottle Coffee', 'Feb 27', 'Dining'),
    seed('t4', 'payment', 62.4, 'Shell', 'Feb 26', 'Transport'),
    seed('t5', 'payment', 89.99, 'Verizon', 'Feb 24', 'Bills'),
    seed('t6', 'payment', 134.2, 'Target', 'Feb 22', 'Shopping'),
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

const round = (n: number) => Math.round(n * 100) / 100

const withBalance = (s: PrototypeState, balance: number): PrototypeState => ({
  ...s,
  balance: round(balance),
  cards: s.cards.map((c) => ({ ...c, balance: round(balance) })),
})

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
      id: String(Date.now()),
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
        if (!(amount > 0) || amount > ref.current.balance) return null
        const tx = newTx({ type, amount, counterparty: recipient, note, status: 'completed', category: type === 'payment' ? 'Bills' : 'Transfers' })
        update((s) => ({ ...withBalance(s, s.balance - amount), transactions: [tx, ...s.transactions] }))
        return tx
      },
      requestMoney: (amount, recipient, note) => {
        const tx = newTx({ type: 'request', amount, counterparty: recipient, note, status: 'pending', category: 'Transfers' })
        update((s) => ({ ...s, transactions: [tx, ...s.transactions] }))
        return tx
      },
      // A pending request is someone asking you for money, so accepting it pays them.
      acceptPending: (id) => {
        const req = ref.current.pendingRequests.find((p) => p.id === id)
        if (!req || req.amount > ref.current.balance) return
        const tx = newTx({ type: 'transfer', amount: req.amount, counterparty: req.from, status: 'completed', category: 'Transfers' })
        update((s) => ({
          ...withBalance(s, s.balance - req.amount),
          pendingRequests: s.pendingRequests.filter((p) => p.id !== id),
          transactions: [tx, ...s.transactions],
        }))
      },
      declinePending: (id) =>
        update((s) => ({ ...s, pendingRequests: s.pendingRequests.filter((p) => p.id !== id) })),
      addGoal: (name, target) =>
        update((s) => ({ ...s, goals: [...s.goals, { id: String(Date.now()), name, target, saved: 0 }] })),
      moveToGoal: (id, amount) => {
        const goal = ref.current.goals.find((g) => g.id === id)
        if (!goal || !amount || amount > ref.current.balance || -amount > goal.saved) return false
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
  return `$${amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}
