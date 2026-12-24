import { ArrowDownLeft, ArrowLeftRight, ArrowUpRight, Award, Bell, CalendarClock, Car, Gauge, Scale, Users, ChartNoAxesColumn, CircleDollarSign, Clock, CreditCard, Globe, HelpCircle, Home, Info, PiggyBank, QrCode, Receipt, ScanLine, Settings, Shield, User, UserPlus, type LucideIcon } from 'lucide-react'

import { routes } from '@/lib/routes'

export type AppNavItem = { label: string; path: string; icon: LucideIcon; keywords?: string[] }

const sections: { title: string; items: AppNavItem[] }[] = [
  {
    title: 'Money',
    items: [
      { label: 'Send', path: routes.send, icon: ArrowUpRight, keywords: ['send money'] },
      { label: 'Request', path: routes.request, icon: ArrowDownLeft, keywords: ['ask'] },
      { label: 'Pay', path: routes.pay, icon: Receipt, keywords: ['bill', 'payment'] },
      { label: 'Transfer', path: routes.transfer, icon: ArrowLeftRight, keywords: ['wire', 'bank'] },
      { label: 'Pending', path: routes.pending, icon: Clock, keywords: ['waiting', 'accept'] },
      { label: 'Saved', path: routes.savedPayments, icon: CircleDollarSign, keywords: ['saved payments', 'biller'] },
      { label: 'Pots', path: routes.pots, icon: PiggyBank, keywords: ['savings', 'goal'] },
      { label: 'Split', path: routes.split, icon: Users, keywords: ['split bill', 'share'] },
      { label: 'Scheduled', path: routes.scheduled, icon: CalendarClock, keywords: ['recurring', 'rent'] },
      { label: 'Budgets', path: routes.budgets, icon: Gauge, keywords: ['limit'] },
      { label: 'Afford?', path: routes.afford, icon: Scale, keywords: ['can i afford', 'safe to spend'] },
      { label: 'Insights', path: routes.insights, icon: ChartNoAxesColumn, keywords: ['spending', 'budget'] },
    ],
  },
  {
    title: 'Yours',
    items: [
      { label: 'Cards', path: routes.cards, icon: CreditCard, keywords: ['visa', 'freeze'] },
      { label: 'Cars', path: routes.cars, icon: Car, keywords: ['vehicle'] },
      { label: 'Houses', path: routes.houses, icon: Home, keywords: ['property'] },
      { label: 'Scan QR', path: routes.scan, icon: ScanLine, keywords: ['camera'] },
      { label: 'Bonuses', path: routes.bonuses, icon: CircleDollarSign, keywords: ['coins', 'rewards'] },
      { label: 'Awards', path: routes.awards, icon: Award, keywords: ['rank'] },
      { label: 'Invite', path: routes.invite, icon: UserPlus, keywords: ['referral', 'share'] },
    ],
  },
  {
    title: 'App',
    items: [
      { label: 'Account', path: routes.account, icon: User, keywords: ['profile', 'sign out'] },
      { label: 'My QR', path: routes.qr, icon: QrCode, keywords: ['code'] },
      { label: 'Security', path: routes.secure, icon: Shield, keywords: ['pin', 'sessions'] },
      { label: 'Settings', path: routes.settings, icon: Settings, keywords: ['preferences'] },
      { label: 'Language', path: routes.language, icon: Globe },
      { label: 'Help', path: routes.help, icon: HelpCircle, keywords: ['support', 'faq'] },
      { label: 'About', path: routes.about, icon: Info, keywords: ['version'] },
    ],
  },
]

export const getMenuSections = () => sections

export const getSearchItems = (): AppNavItem[] => [
  ...sections.flatMap((s) => s.items),
  { label: 'Notifications', path: routes.notifications, icon: Bell, keywords: ['alerts'] },
]

export function filterSearchItems(query: string, items: AppNavItem[]): AppNavItem[] {
  const q = query.trim().toLowerCase()
  if (!q) return items
  return items.filter((i) => i.label.toLowerCase().includes(q) || i.keywords?.some((k) => k.includes(q)))
}
