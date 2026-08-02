import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Bell, QrCode, Search } from 'lucide-react'

import { BottomNavigation } from '@/components/fintech/BottomNavigation'
import { NavHeader } from '@/components/fintech/layout/NavHeader'
import { ScreenBody, ScreenShell } from '@/components/fintech/layout/ScreenShell'
import { EmptyState, ListRow } from '@/components/fintech/ui/Primitives'
import { filterSearchItems, getCategoryItems, getSearchItems } from '@/lib/appNavigation'
import { routes } from '@/lib/routes'
import { usePrototype, formatBalance } from '@/prototype/PrototypeProvider'

export function SearchScreen() {
  const [query, setQuery] = useState('')
  const navigate = useNavigate()
  const items = getSearchItems()
  const filtered = filterSearchItems(query, items)

  return (
    <ScreenShell header={<NavHeader title="Search" />}>
      <div className="px-4 pt-2">
        <label className="flex items-center gap-2 rounded-xl bg-[#F5F5F4] px-4 py-3">
          <Search className="size-5 shrink-0 text-[#78716C]" aria-hidden />
          <input
            autoFocus
            aria-label="Search services and payments"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search services, payments..."
            className="flex-1 bg-transparent text-[16px] outline-none"
          />
        </label>
      </div>
      <div className="mt-4">
        {(query ? filtered : items).map((item) => (
          <ListRow
            key={item.label}
            label={item.label}
            icon={item.icon}
            onClick={() => navigate(item.path)}
          />
        ))}
        {query && filtered.length === 0 && (
          <EmptyState
            icon={<Search className="size-6" strokeWidth={2} />}
            title="No results"
            description={`Nothing matched "${query}". Try a different search term.`}
          />
        )}
      </div>
    </ScreenShell>
  )
}

export function NotificationsScreen() {
  const navigate = useNavigate()
  const { transactions, pendingRequests } = usePrototype()

  const notifications = [
    ...pendingRequests.slice(0, 1).map((p) => ({
      id: `pending-${p.id}`,
      title: 'Payment request',
      body: `${p.from} requested ${formatBalance(p.amount)}`,
      time: 'Now',
      path: routes.pending,
    })),
    ...transactions.slice(0, 3).map((t) => ({
      id: t.id,
      title: t.type === 'deposit' ? 'Payment received' : t.type === 'payment' ? 'Payment sent' : 'Activity',
      body: `${t.type === 'deposit' ? '+' : ''}${formatBalance(t.amount)} · ${t.counterparty}`,
      time: t.date,
      path: routes.cardMonitoring,
    })),
  ]

  if (notifications.length === 0) {
    return (
      <ScreenShell header={<NavHeader title="Notifications" />}>
        <EmptyState
          icon={<Bell className="size-6" strokeWidth={2} />}
          title="No notifications yet"
          description="Payments, requests, and account activity will appear here."
        />
      </ScreenShell>
    )
  }

  return (
    <ScreenShell header={<NavHeader title="Notifications" />}>
      {notifications.map((n) => (
        <button
          key={n.id}
          type="button"
          onClick={() => navigate(n.path)}
          className="flex w-full gap-3 border-b border-[#F5F5F4] px-5 py-4 text-left transition-colors active:bg-[#FAFAF9]"
        >
          <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#F0FDFA]">
            <Bell className="size-5 text-[#0F766E]" />
          </div>
          <div className="flex-1">
            <p className="text-[16px] font-medium">{n.title}</p>
            <p className="text-[14px] text-[#78716C]">{n.body}</p>
          </div>
          <span className="text-[12px] text-[#78716C]">{n.time}</span>
        </button>
      ))}
    </ScreenShell>
  )
}

export function CategoriesScreen() {
  const navigate = useNavigate()
  const categories = getCategoryItems()

  return (
    <ScreenShell
      variant="fixed"
      header={<NavHeader title="Categories" backTo={routes.main} />}
      footer={<BottomNavigation />}
    >
      <ScreenBody className="p-4 pb-2">
        <div className="grid grid-cols-2 gap-3">
          {categories.map((cat) => (
            <button
              key={cat.label}
              type="button"
              onClick={() => navigate(cat.path)}
              className="flex flex-col items-start gap-3 rounded-2xl bg-[#F5F5F4] p-4 text-left transition-transform active:scale-[0.98]"
            >
              <span className="flex size-10 items-center justify-center rounded-xl bg-white text-[#0F766E]">
                {cat.icon}
              </span>
              <span className="text-[14px] font-medium">{cat.label}</span>
            </button>
          ))}
        </div>
      </ScreenBody>
    </ScreenShell>
  )
}

export function ScanScreen() {
  const navigate = useNavigate()

  return (
    <ScreenShell variant="fixed" header={<NavHeader title="Scan QR" />} footer={<BottomNavigation />}>
      <ScreenBody className="items-center justify-center px-8">
        <div className="relative flex size-64 items-center justify-center rounded-3xl border-2 border-dashed border-[#0F766E] bg-[#F0FDFA]">
          <div className="absolute inset-8 rounded-2xl border-2 border-[#0F766E]" />
          <QrCode className="size-16 text-[#0F766E]" strokeWidth={1.5} />
        </div>
        <p className="mt-8 text-center text-[16px] text-[#78716C]">
          Point your camera at a QR code to pay or receive money
        </p>
        <button
          type="button"
          onClick={() => navigate(routes.pay)}
          className="mt-8 text-[16px] font-medium text-[#0F766E]"
        >
          Enter code manually
        </button>
      </ScreenBody>
    </ScreenShell>
  )
}
