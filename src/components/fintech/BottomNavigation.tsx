import { useNavigate, useLocation } from 'react-router-dom'
import { Home, LayoutGrid, ScanLine } from 'lucide-react'

import { getActiveTab } from '@/lib/appNavigation'
import { routes } from '@/lib/routes'
import { cn } from '@/lib/utils'

const tabs = [
  { id: 'home' as const, path: routes.main, label: 'Home', icon: Home },
  { id: 'scan' as const, path: routes.scan, label: 'Scan', icon: ScanLine, primary: true },
  { id: 'categories' as const, path: routes.categories, label: 'Menu', icon: LayoutGrid },
]

export function BottomNavigation() {
  const navigate = useNavigate()
  const location = useLocation()
  const activeTab = getActiveTab(location.pathname)

  return (
    <div className="sticky bottom-0 z-40 mt-auto">
      <div className="relative h-[105px]">
        <div className="absolute inset-x-0 bottom-0 top-[29px] rounded-t-[24px] bg-white shadow-[0_-0.6px_0_0_#E7E5E4]" />
        <div className="absolute bottom-5 left-0 right-0 flex items-end justify-around px-6">
          {tabs.map((tab) => {
            if (tab.primary) {
              const active = activeTab === 'scan'
              return (
                <button
                  key={tab.id}
                  type="button"
                  aria-label={tab.label}
                  aria-current={active ? 'page' : undefined}
                  onClick={() => navigate(tab.path)}
                  className={cn(
                    '-mt-7 flex size-[56px] items-center justify-center rounded-full text-white shadow-[0_8px_24px_rgba(15,118,110,0.35)] transition-transform active:scale-95',
                    active ? 'bg-[#0D5D56]' : 'bg-[#0F766E]',
                  )}
                >
                  <tab.icon className="size-6" strokeWidth={2} />
                </button>
              )
            }
            const active = activeTab === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                aria-label={tab.label}
                aria-current={active ? 'page' : undefined}
                onClick={() => navigate(tab.path)}
                className={cn(
                  'flex min-w-[56px] flex-col items-center gap-0.5 pb-0.5 transition-colors',
                  active ? 'text-[#1C1917]' : 'text-[#78716C]',
                )}
              >
                <tab.icon className="size-6" strokeWidth={active ? 2.5 : 2} />
                <span className="text-[10px] font-medium">{tab.label}</span>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}

export function StatusBar() {
  return (
    <div className="sticky top-0 z-40 flex h-11 shrink-0 items-end justify-between bg-white px-6 pb-1.5 text-[15px] font-semibold text-[#1C1917]">
      <span>9:41</span>
      <div className="flex items-center gap-1">
        <svg width="18" height="12" viewBox="0 0 18 12" fill="currentColor" aria-hidden>
          <rect x="0" y="8" width="3" height="4" rx="0.5" />
          <rect x="5" y="5" width="3" height="7" rx="0.5" />
          <rect x="10" y="2" width="3" height="10" rx="0.5" />
          <rect x="15" y="0" width="3" height="12" rx="0.5" />
        </svg>
        <svg width="16" height="12" viewBox="0 0 16 12" fill="currentColor" aria-hidden>
          <path d="M8 2.4C5.6 2.4 3.4 3.3 1.8 4.8L0 3C2.1 1.1 4.9 0 8 0s5.9 1.1 8 3l-1.8 1.8C12.6 3.3 10.4 2.4 8 2.4zm0 4.8c-1.5 0-2.9.6-3.9 1.6L2.3 6.6C3.8 5.1 5.8 4.2 8 4.2s4.2.9 5.7 2.4l-1.8 1.8C10.9 7.8 9.5 7.2 8 7.2zM8 12c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2z" />
        </svg>
        <svg width="25" height="12" viewBox="0 0 25 12" fill="currentColor" aria-hidden>
          <rect x="0" y="1" width="21" height="10" rx="2" stroke="currentColor" strokeWidth="1" fill="none" />
          <rect x="22" y="4" width="2" height="4" rx="0.5" />
          <rect x="2" y="3" width="14" height="6" rx="1" fill="currentColor" />
        </svg>
      </div>
    </div>
  )
}
