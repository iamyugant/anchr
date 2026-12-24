import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { ArrowDownLeft, ArrowLeftRight, ArrowUpRight, CreditCard, House, LayoutGrid, Plus, Receipt, ScanLine, Activity } from 'lucide-react'

import { Row, Sheet } from '@/components/app/ui'
import { useBack, useBackState } from '@/lib/back'
import { routes } from '@/lib/routes'
import { cn } from '@/lib/utils'

const tabs = [
  { path: routes.main, label: 'Home', icon: House, column: 0 },
  { path: routes.activity, label: 'Activity', icon: Activity, column: 1 },
  { path: routes.cards, label: 'Cards', icon: CreditCard, column: 3 },
  { path: routes.categories, label: 'Menu', icon: LayoutGrid, column: 4 },
]

const moves = [
  { path: routes.send, label: 'Send money', detail: 'To a phone number', icon: ArrowUpRight },
  { path: routes.request, label: 'Request money', detail: 'Ask someone to pay you', icon: ArrowDownLeft },
  { path: routes.pay, label: 'Pay a bill', detail: 'Billers and services', icon: Receipt },
  { path: routes.transfer, label: 'Transfer', detail: 'Move money out', icon: ArrowLeftRight },
  { path: routes.scan, label: 'Scan QR', detail: 'Pay from a code', icon: ScanLine },
]

export function TabBar() {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [move, setMove, closeMove] = useBackState<boolean>('move')
  const open = !!move
  const back = useBack()
  const active = tabs.find((t) => t.path === pathname)
  const [column, setColumn] = useState(active?.column ?? 0)
  if (active && active.column !== column) setColumn(active.column)

  // Tabs sit side by side, so back from any of them returns to Home, not to the last tab.
  const go = (path: string) => {
    if (path === pathname) return
    if (path === routes.main) back()
    else navigate(path, { replace: !!active && pathname !== routes.main })
  }

  const tab = ({ path, label, icon: Icon }: (typeof tabs)[number]) => (
    <button key={path} type="button" aria-current={pathname === path ? 'page' : undefined} onClick={() => go(path)} className={cn('press relative flex h-14 flex-col items-center justify-center gap-0.5 text-[11px] font-semibold', pathname === path ? 'text-brand-deep' : 'text-ink-2')}>
      <Icon className="size-[22px]" strokeWidth={pathname === path ? 2.4 : 1.8} />
      {label}
    </button>
  )

  return (
    <>
      <nav aria-label="Main" inert={!active} className={cn('absolute inset-x-3 bottom-[max(1.25rem,env(safe-area-inset-bottom))] z-30 rounded-full material p-1.5 shadow-[0_10px_34px_rgb(6_47_44/0.16)] backdrop-blur-xl transition-transform duration-[380ms] ease-[var(--ease-drawer)]', !active && 'translate-y-[140%]')}>
        <div className="relative grid grid-cols-5">
          <span aria-hidden className="absolute inset-y-0 left-0 w-1/5 rounded-full bg-mint transition-transform duration-300 ease-[var(--ease-out)]" style={{ transform: `translateX(${column * 100}%)` }} />
          {tabs.slice(0, 2).map(tab)}
          <button type="button" aria-label="Move money" aria-haspopup="dialog" onClick={() => setMove(true)} className="press relative mx-auto flex size-14 items-center justify-center rounded-full bg-brand text-white">
            <Plus className={cn('size-6 transition-transform duration-300 ease-[var(--ease-out)]', open && 'rotate-45')} />
          </button>
          {tabs.slice(2).map(tab)}
        </div>
      </nav>
      <Sheet open={open} onClose={closeMove} title="Move money">
        <div className="overflow-hidden rounded-3xl bg-surface">
          {moves.map(({ path, label, detail, icon: Icon }) => (
            <Row
              key={path}
              icon={<Icon className="size-[18px]" />}
              label={label}
              detail={detail}
              // Replacing the sheet's history entry closes it, and back returns here.
              onClick={() => navigate(path, { replace: true })}
            />
          ))}
        </div>
      </Sheet>
    </>
  )
}
