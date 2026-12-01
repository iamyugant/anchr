import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'

export type Transaction = {
  id: string
  type: 'payment' | 'transfer' | 'request' | 'deposit'
  amount: number
  counterparty: string
  date: string
  status: 'completed' | 'pending'
}

export type PendingRequest = {
  id: string
  from: string
  amount: number
  status: string
}

type PrototypeState = {
  hasSeenWalkthrough: boolean
  hasAccount: boolean
  isAuthenticated: boolean
  pin: string
  phone: string
  silentMode: boolean
  silentUntil: string | null
  balance: number
  bonuses: number
  cars: { id: string; name: string; plate: string }[]
  houses: { id: string; name: string; address: string }[]
  savedPayments: { id: string; label: string; number: string; provider: string }[]
  cards: { id: string; last4: string; holder: string; expires: string; balance: number }[]
  sessions: { id: string; device: string; location: string; active: boolean; time?: string }[]
  transactions: Transaction[]
  pendingRequests: PendingRequest[]
}

type PrototypeContextValue = PrototypeState & {
  completeWalkthrough: () => void
  signIn: (phone?: string) => void
  signOut: () => void
  setPin: (pin: string) => void
  verifyPin: (pin: string) => boolean
  toggleSilentMode: (until?: Date) => void
  addCar: (car: Omit<PrototypeState['cars'][0], 'id'>) => void
  addSavedPayment: (payment: Omit<PrototypeState['savedPayments'][0], 'id'>) => void
  addCard: (card: Omit<PrototypeState['cards'][0], 'id' | 'balance'>) => void
  sendMoney: (amount: number, recipient: string, type: 'payment' | 'transfer') => boolean
  requestMoney: (amount: number, recipient: string) => void
  acceptPending: (id: string) => void
  terminateSession: (id: string) => void
  inviteFriend: () => void
}

const STORAGE_KEY = 'anchr-prototype'

/** Fictional demo identity shown on cards. */
export const DEMO_CARD_HOLDER = 'ALEX MORGAN'
/** Placeholder left over from the original UI template; migrated on load. */
const LEGACY_CARD_HOLDER = 'JAMSHID TASHPULATOV'

const defaultState: PrototypeState = {
  hasSeenWalkthrough: false,
  hasAccount: false,
  isAuthenticated: false,
  pin: '1234',
  phone: '',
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
  cards: [
    {
      id: '1',
      last4: '4782',
      holder: DEMO_CARD_HOLDER,
      expires: '09/28',
      balance: 2400,
    },
  ],
  sessions: [
    {
      id: '1',
      device: 'iPhone iOS 17.2',
      location: '192.168.1.42 — San Francisco, CA',
      active: true,
    },
    {
      id: '2',
      device: 'MacBook Safari',
      location: '192.168.1.42 — San Francisco, CA',
      active: false,
      time: '09:35',
    },
  ],
  transactions: [
    {
      id: 't1',
      type: 'deposit',
      amount: 3200,
      counterparty: 'Direct deposit',
      date: 'Mar 1',
      status: 'completed',
    },
    {
      id: 't2',
      type: 'payment',
      amount: 45.99,
      counterparty: 'Whole Foods',
      date: 'Feb 28',
      status: 'completed',
    },
  ],
  pendingRequests: [
    { id: '1', from: 'Alex K.', amount: 150, status: 'Waiting' },
    { id: '2', from: 'Maria S.', amount: 75, status: 'Waiting' },
  ],
}

function loadState(): PrototypeState {
  try {
    const saved = localStorage.getItem(STORAGE_KEY) ?? sessionStorage.getItem('fintech-prototype')
    if (saved) {
      try {
        const state: PrototypeState = { ...defaultState, ...JSON.parse(saved) }
        // Returning visitors saved the template name; swap it for the demo one.
        state.cards = state.cards.map((c) =>
          c.holder === LEGACY_CARD_HOLDER ? { ...c, holder: DEMO_CARD_HOLDER } : c,
        )
        return state
      } catch {
        return defaultState
      }
    }
  } catch {
    // localStorage blocked (private mode, etc.)
  }
  return defaultState
}

function serializeState(state: PrototypeState) {
  return {
    hasSeenWalkthrough: state.hasSeenWalkthrough,
    hasAccount: state.hasAccount,
    isAuthenticated: state.isAuthenticated,
    pin: state.pin,
    phone: state.phone,
    silentMode: state.silentMode,
    silentUntil: state.silentUntil,
    balance: state.balance,
    bonuses: state.bonuses,
    cars: state.cars,
    houses: state.houses,
    savedPayments: state.savedPayments,
    cards: state.cards,
    sessions: state.sessions,
    transactions: state.transactions,
    pendingRequests: state.pendingRequests,
  }
}

const PrototypeContext = createContext<PrototypeContextValue | null>(null)

export function PrototypeProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PrototypeState>(loadState)

  const persist = useCallback((next: PrototypeState) => {
    setState(next)
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(serializeState(next)))
    } catch {
      // Ignore quota / private-mode write failures for the prototype demo.
    }
  }, [])

  const value = useMemo<PrototypeContextValue>(
    () => ({
      ...state,
      completeWalkthrough: () => persist({ ...state, hasSeenWalkthrough: true }),
      signIn: (phone) =>
        persist({
          ...state,
          isAuthenticated: true,
          hasAccount: true,
          phone: phone ?? state.phone,
        }),
      signOut: () => persist({ ...state, isAuthenticated: false }),
      setPin: (pin) => persist({ ...state, pin }),
      verifyPin: (pin) => pin === state.pin,
      toggleSilentMode: (until) =>
        persist({
          ...state,
          silentMode: !state.silentMode,
          silentUntil: until?.toISOString() ?? null,
        }),
      addCar: (car) =>
        persist({
          ...state,
          cars: [...state.cars, { ...car, id: String(Date.now()) }],
        }),
      addSavedPayment: (payment) =>
        persist({
          ...state,
          savedPayments: [...state.savedPayments, { ...payment, id: String(Date.now()) }],
        }),
      addCard: (card) => {
        const newCard = {
          ...card,
          id: String(Date.now()),
          balance: state.balance,
        }
        persist({ ...state, cards: [...state.cards, newCard] })
      },
      sendMoney: (amount, recipient, type) => {
        if (amount <= 0 || amount > state.balance) return false
        const tx: Transaction = {
          id: String(Date.now()),
          type,
          amount,
          counterparty: recipient,
          date: 'Today',
          status: 'completed',
        }
        const nextBalance = state.balance - amount
        persist({
          ...state,
          balance: nextBalance,
          cards: state.cards.map((c, i) => (i === 0 ? { ...c, balance: nextBalance } : c)),
          transactions: [tx, ...state.transactions],
        })
        return true
      },
      requestMoney: (amount, recipient) => {
        const tx: Transaction = {
          id: String(Date.now()),
          type: 'request',
          amount,
          counterparty: recipient,
          date: 'Today',
          status: 'pending',
        }
        persist({
          ...state,
          transactions: [tx, ...state.transactions],
        })
      },
      acceptPending: (id) => {
        const req = state.pendingRequests.find((p) => p.id === id)
        if (!req) return
        const tx: Transaction = {
          id: String(Date.now()),
          type: 'deposit',
          amount: req.amount,
          counterparty: req.from,
          date: 'Today',
          status: 'completed',
        }
        const nextBalance = state.balance + req.amount
        persist({
          ...state,
          balance: nextBalance,
          cards: state.cards.map((c, i) => (i === 0 ? { ...c, balance: nextBalance } : c)),
          pendingRequests: state.pendingRequests.filter((p) => p.id !== id),
          transactions: [tx, ...state.transactions],
        })
      },
      terminateSession: (id) =>
        persist({
          ...state,
          sessions: state.sessions.filter((s) => s.id !== id),
        }),
      inviteFriend: () => persist({ ...state, bonuses: state.bonuses + 100 }),
    }),
    [persist, state],
  )

  return <PrototypeContext.Provider value={value}>{children}</PrototypeContext.Provider>
}

export function usePrototype() {
  const ctx = useContext(PrototypeContext)
  if (!ctx) throw new Error('usePrototype must be used within PrototypeProvider')
  return ctx
}

const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })

/** US dollar formatting, e.g. 2400 → "$2,400.00". */
export function formatBalance(amount: number) {
  return usd.format(amount)
}
