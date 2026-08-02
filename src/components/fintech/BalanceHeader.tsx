import { Bell, Search } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

import { routes } from '@/lib/routes'
import { formatBalance, usePrototype } from '@/prototype/PrototypeProvider'

export function BalanceHeader() {
  const navigate = useNavigate()
  const { balance } = usePrototype()

  return (
    <div className="flex items-center justify-between px-6 pt-[10px]">
      <div className="flex flex-col text-[#090a0a]">
        <p className="text-[18px] font-medium leading-6">Total balance</p>
        <p className="text-[24px] font-bold leading-8">{formatBalance(balance)}</p>
      </div>
      <div className="flex items-center gap-3">
        <button
          type="button"
          aria-label="Notifications"
          onClick={() => navigate(routes.notifications)}
          className="text-[#090a0a] transition-opacity active:opacity-60"
        >
          <Bell className="size-6" strokeWidth={1.75} />
        </button>
        <button
          type="button"
          aria-label="Search"
          onClick={() => navigate(routes.search)}
          className="text-[#090a0a] transition-opacity active:opacity-60"
        >
          <Search className="size-6" strokeWidth={1.75} />
        </button>
      </div>
    </div>
  )
}
