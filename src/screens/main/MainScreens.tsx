import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Bell, ChevronRight, QrCode, Search } from 'lucide-react'

import { Button, EmptyState, Group, Row, Screen } from '@/components/app/ui'
import { filterSearchItems, getMenuSections, getSearchItems } from '@/lib/appNavigation'
import { routes } from '@/lib/routes'
import { formatBalance, usePrototype } from '@/prototype/PrototypeProvider'

export function SearchScreen() {
  const [query, setQuery] = useState('')
  const navigate = useNavigate()
  const found = filterSearchItems(query, getSearchItems())

  return (
    <Screen back title="Search">
      <label className="flex h-12 items-center gap-2 rounded-2xl bg-surface px-4">
        <Search className="size-4 text-ink-2" aria-hidden />
        <input type="search" enterKeyHint="search" autoFocus aria-label="Search services and payments" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search services and payments" className="min-w-0 flex-1 bg-transparent text-[16px] outline-none" />
      </label>
      {found.length ? (
        <Group>
          {found.map(({ label, path, icon: Icon }) => (
            <Row key={label} label={label} icon={<Icon className="size-[18px]" />} onClick={() => navigate(path)} />
          ))}
        </Group>
      ) : (
        <EmptyState icon={<Search className="size-6" />} title="No results" description={`Nothing matched "${query}".`} />
      )}
    </Screen>
  )
}

export function NotificationsScreen() {
  const navigate = useNavigate()
  const { transactions, pendingRequests, silentMode } = usePrototype()
  const items = [
    ...pendingRequests.map((p) => ({ id: `p${p.id}`, title: `${p.from} asked for ${formatBalance(p.amount)}`, detail: 'Waiting for you', path: routes.pending })),
    ...transactions.slice(0, 4).map((t) => ({
      id: t.id,
      title: t.type === 'deposit' ? `${formatBalance(t.amount)} received` : t.type === 'request' ? `You requested ${formatBalance(t.amount)}` : `${formatBalance(t.amount)} sent`,
      detail: `${t.counterparty}, ${t.date}`,
      path: routes.activity,
    })),
  ]

  return (
    <Screen back title="Notifications">
      {silentMode && <p className="mb-2 rounded-2xl bg-mint px-4 py-3 text-[13px] font-medium text-brand-night">Silent mode is on. New alerts are muted.</p>}
      {items.length ? (
        <Group className="mt-0">
          {items.map((n) => (
            <Row key={n.id} icon={<Bell className="size-[18px]" />} label={n.title} detail={n.detail} onClick={() => navigate(n.path)} chevron />
          ))}
        </Group>
      ) : (
        <EmptyState icon={<Bell className="size-6" />} title="No notifications yet" description="Payments and requests show up here." />
      )}
    </Screen>
  )
}

export function CategoriesScreen() {
  const navigate = useNavigate()
  return (
    <Screen tabbed title="Menu">
      {getMenuSections().map((section) => (
        <Group key={section.title} title={section.title}>
          <div className="grid grid-cols-4 gap-y-4 p-3">
            {section.items.map(({ label, path, icon: Icon }) => (
              <button key={label} type="button" onClick={() => navigate(path)} className="press flex flex-col items-center gap-2 text-center text-[12px] font-medium leading-tight">
                <span className="flex size-12 items-center justify-center rounded-2xl bg-canvas text-brand"><Icon className="size-[22px]" /></span>
                {label}
              </button>
            ))}
          </div>
        </Group>
      ))}
    </Screen>
  )
}

export function ScanScreen() {
  const navigate = useNavigate()
  return (
    <Screen back title="Scan QR" footer={<Button tone="quiet" onClick={() => navigate(routes.pay)}>Enter details by hand <ChevronRight className="size-4" /></Button>}>
      <div className="on-dark flex h-full flex-col items-center justify-center rounded-[32px] bg-brand-night px-8 text-white">
        <div className="relative size-60">
          {['left-0 top-0 border-l-4 border-t-4 rounded-tl-3xl', 'right-0 top-0 border-r-4 border-t-4 rounded-tr-3xl', 'left-0 bottom-0 border-b-4 border-l-4 rounded-bl-3xl', 'right-0 bottom-0 border-b-4 border-r-4 rounded-br-3xl'].map((c) => (
            <span key={c} className={`absolute size-12 border-mint ${c}`} />
          ))}
          <span className="scanline absolute inset-x-3 top-1 h-0.5 rounded-full bg-mint shadow-[0_0_16px_4px_rgb(201_242_227/0.5)]" />
          <QrCode className="absolute inset-0 m-auto size-24 text-white/25" strokeWidth={1} />
        </div>
        <p className="mt-10 text-center text-[15px] leading-relaxed text-white/70">This demo does not use your camera.</p>
      </div>
    </Screen>
  )
}
