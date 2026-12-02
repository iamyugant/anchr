import { useNavigate } from 'react-router-dom'

import { routes } from '@/lib/routes'

export function SavedPaymentsHeader() {
  const navigate = useNavigate()

  return (
    <div className="flex items-center justify-between p-4">
      <p className="text-[18px] leading-[18px] text-ink">Saved payments</p>
      <button
        type="button"
        onClick={() => navigate(routes.savedPayments)}
        className="rounded-[12.5px] bg-bone-soft px-[25px] py-1 text-[11px] font-medium leading-4 text-ink transition-colors active:bg-bone"
      >
        All
      </button>
    </div>
  )
}
