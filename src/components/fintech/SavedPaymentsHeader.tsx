import { useNavigate } from 'react-router-dom'

import { routes } from '@/lib/routes'

export function SavedPaymentsHeader() {
  const navigate = useNavigate()

  return (
    <div className="flex items-center justify-between p-4">
      <p className="text-[18px] leading-[18px] text-[#090a0a]">Saved payments</p>
      <button
        type="button"
        onClick={() => navigate(routes.savedPayments)}
        className="rounded-[12.5px] bg-[#f2f4f5] px-[25px] py-1 text-[10px] font-medium leading-4 text-[#1f2022] transition-colors active:bg-[#e5e8ea]"
      >
        All
      </button>
    </div>
  )
}
