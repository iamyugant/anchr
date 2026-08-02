import type { ReactNode } from 'react'
import {
  Award,
  Bell,
  Car,
  CircleDollarSign,
  Clock,
  CreditCard,
  Globe,
  HelpCircle,
  Home,
  Info,
  QrCode,
  Send,
  Settings,
  Shield,
  User,
  Wallet,
} from 'lucide-react'

import { routes } from '@/lib/routes'

export type AppNavItem = {
  label: string
  path: string
  icon: ReactNode
  keywords?: string[]
}

export const appNavItems: AppNavItem[] = [
  { label: 'Pay', path: routes.pay, icon: null, keywords: ['bill', 'payment'] },
  { label: 'Send money', path: routes.send, icon: null, keywords: ['transfer', 'send'] },
  { label: 'Request money', path: routes.request, icon: null, keywords: ['request', 'ask'] },
  { label: 'Transfer', path: routes.transfer, icon: null, keywords: ['wire', 'bank'] },
  { label: 'Pending', path: routes.pending, icon: null, keywords: ['waiting', 'accept'] },
  { label: 'Saved payments', path: routes.savedPayments, icon: null, keywords: ['verizon', 'phone', 'bill'] },
  { label: 'My cars', path: routes.cars, icon: null, keywords: ['vehicle', 'auto'] },
  { label: 'My houses', path: routes.houses, icon: null, keywords: ['home', 'property'] },
  { label: 'Cards', path: routes.cards, icon: null, keywords: ['visa', 'debit', 'credit'] },
  { label: 'Bonuses', path: routes.bonuses, icon: null, keywords: ['coins', 'rewards'] },
  { label: 'Awards', path: routes.awards, icon: null, keywords: ['rank', 'leaderboard'] },
  { label: 'Invite friends', path: routes.invite, icon: null, keywords: ['referral', 'share'] },
  { label: 'Settings', path: routes.settings, icon: null, keywords: ['preferences'] },
  { label: 'Account', path: routes.account, icon: null, keywords: ['profile', 'sign out'] },
  { label: 'Security', path: routes.secure, icon: null, keywords: ['pin', 'sessions'] },
  { label: 'Help', path: routes.help, icon: null, keywords: ['support', 'faq'] },
  { label: 'Language', path: routes.language, icon: null, keywords: ['locale'] },
  { label: 'About', path: routes.about, icon: null, keywords: ['version'] },
  { label: 'Scan QR', path: routes.scan, icon: null, keywords: ['qr', 'camera'] },
]

/** Category grid items with icons */
export function getCategoryItems(): AppNavItem[] {
  return [
    { label: 'Payments', path: routes.savedPayments, icon: <CreditCard className="size-5" /> },
    { label: 'Send money', path: routes.send, icon: <Send className="size-5" /> },
    { label: 'Transfer', path: routes.transfer, icon: <Wallet className="size-5" /> },
    { label: 'Pending', path: routes.pending, icon: <Clock className="size-5" /> },
    { label: 'Cars', path: routes.cars, icon: <Car className="size-5" /> },
    { label: 'Houses', path: routes.houses, icon: <Home className="size-5" /> },
    { label: 'Cards', path: routes.cards, icon: <CreditCard className="size-5" /> },
    { label: 'Bonuses', path: routes.bonuses, icon: <CircleDollarSign className="size-5" /> },
    { label: 'Awards', path: routes.awards, icon: <Award className="size-5" /> },
    { label: 'Invite', path: routes.invite, icon: <User className="size-5" /> },
    { label: 'Settings', path: routes.settings, icon: <Settings className="size-5" /> },
    { label: 'Account', path: routes.account, icon: <User className="size-5" /> },
    { label: 'My QR code', path: routes.qr, icon: <QrCode className="size-5" /> },
    { label: 'Security', path: routes.secure, icon: <Shield className="size-5" /> },
    { label: 'Help', path: routes.help, icon: <HelpCircle className="size-5" /> },
    { label: 'Language', path: routes.language, icon: <Globe className="size-5" /> },
    { label: 'About', path: routes.about, icon: <Info className="size-5" /> },
  ]
}

/** Search list with icons */
export function getSearchItems(): AppNavItem[] {
  return [
    { label: 'Pay', path: routes.pay, icon: <Wallet className="size-5" /> },
    { label: 'Send money', path: routes.send, icon: <Send className="size-5" /> },
    { label: 'Request money', path: routes.request, icon: <Send className="size-5" /> },
    { label: 'Transfer', path: routes.transfer, icon: <Wallet className="size-5" /> },
    { label: 'Pending', path: routes.pending, icon: <Clock className="size-5" /> },
    { label: 'Saved payments', path: routes.savedPayments, icon: <CreditCard className="size-5" /> },
    { label: 'My cars', path: routes.cars, icon: <Car className="size-5" /> },
    { label: 'My houses', path: routes.houses, icon: <Home className="size-5" /> },
    { label: 'Cards', path: routes.cards, icon: <CreditCard className="size-5" /> },
    { label: 'Bonuses', path: routes.bonuses, icon: <CircleDollarSign className="size-5" /> },
    { label: 'Awards', path: routes.awards, icon: <Award className="size-5" /> },
    { label: 'Invite friends', path: routes.invite, icon: <User className="size-5" /> },
    { label: 'Scan QR', path: routes.scan, icon: <QrCode className="size-5" /> },
    { label: 'Settings', path: routes.settings, icon: <Settings className="size-5" /> },
    { label: 'Account', path: routes.account, icon: <User className="size-5" /> },
    { label: 'Security', path: routes.secure, icon: <Shield className="size-5" /> },
    { label: 'Help', path: routes.help, icon: <HelpCircle className="size-5" /> },
    { label: 'Notifications', path: routes.notifications, icon: <Bell className="size-5" /> },
  ]
}

const CATEGORIES_SECTION = new Set<string>([
  routes.categories,
  routes.settings,
  routes.account,
  routes.qr,
  routes.secure,
  routes.help,
  routes.language,
  routes.about,
  routes.cards,
  routes.addCard,
  routes.cardMonitoring,
  routes.editCard,
  routes.sessions,
  routes.paidServices,
  routes.changePin,
  routes.silentMode,
  routes.drivingLicence,
])

export type TabId = 'home' | 'scan' | 'categories'

export function getActiveTab(pathname: string): TabId {
  if (pathname === routes.scan) return 'scan'
  if (CATEGORIES_SECTION.has(pathname) || pathname.startsWith('/cards/')) return 'categories'
  return 'home'
}

export function filterSearchItems(query: string, items: AppNavItem[]): AppNavItem[] {
  const q = query.trim().toLowerCase()
  if (!q) return items
  return items.filter(
    (item) =>
      item.label.toLowerCase().includes(q) ||
      item.keywords?.some((k) => k.includes(q)),
  )
}
