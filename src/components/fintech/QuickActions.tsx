import { useNavigate } from 'react-router-dom'

import { WalletActionIcon } from '@/components/fintech/icons/WalletActionIcon'
import { routes } from '@/lib/routes'

const actions = [
  { id: 'pay', variant: 'pay' as const, label: 'Pay', path: routes.pay },
  { id: 'send', variant: 'send' as const, label: 'Send', path: routes.send },
  { id: 'request', variant: 'request' as const, label: 'Request', path: routes.request },
  { id: 'pending', variant: 'pending' as const, label: 'Pending', path: routes.pending },
] as const

export function QuickActions() {
  const navigate = useNavigate()

  return (
    <div className="grid grid-cols-4 gap-2 px-4 py-4">
      {actions.map((action) => (
        <button
          key={action.id}
          type="button"
          onClick={() => navigate(action.path)}
          className="flex flex-col items-center gap-2 transition-opacity active:opacity-60"
        >
          <WalletActionIcon variant={action.variant} className="h-7 w-[34px]" />
          <span className="text-[12px] leading-4 text-[#303437]">{action.label}</span>
        </button>
      ))}
    </div>
  )
}
