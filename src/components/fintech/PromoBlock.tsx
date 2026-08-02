import { ChevronRight, CircleDollarSign, UserPlus } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

import { PrimaryButton } from '@/components/fintech/ui/Primitives'
import { routes } from '@/lib/routes'
import { usePrototype } from '@/prototype/PrototypeProvider'

export function PromoBlock() {
  const navigate = useNavigate()
  const { bonuses } = usePrototype()

  return (
    <div className="mt-6 flex flex-col gap-4 pb-2">
      <div className="flex flex-col gap-6 px-4 py-4">
        <div className="text-center text-[18px] font-medium leading-[18px] text-[#1f2022]">
          <p>Invite friends.</p>
          <p>Earn coins and get a bonus!</p>
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CircleDollarSign className="size-4 text-[#f59e0b]" strokeWidth={2} />
            <p className="text-[12px] font-medium leading-[14px] text-[#1f2022]">Bonuses: {bonuses}</p>
          </div>
          <p className="text-[12px] font-medium leading-[14px] text-[#1f2022]">Your position : {bonuses > 0 ? Math.max(1, 12 - Math.floor(bonuses / 100)) : '—'}</p>
        </div>
        <p className="text-center text-[10px] font-medium leading-4 text-[#1f2022]">
          Remaining: 3 days, 08:25:239
        </p>
        <PrimaryButton fullWidth onClick={() => navigate(routes.invite)}>
          Invite friends
        </PrimaryButton>
      </div>
      <button
        type="button"
        onClick={() => navigate(routes.invite)}
        className="flex h-12 w-full items-center justify-between px-4 text-left transition-colors active:bg-[#f9fafb]"
      >
        <div className="flex items-center gap-3">
          <span className="flex size-6 items-center justify-center rounded-full bg-[#0F766E] text-white">
            <UserPlus className="size-3.5" strokeWidth={2.5} />
          </span>
          <p className="text-[18px] font-medium leading-[18px] text-[#1f2022]">To invite a friend</p>
        </div>
        <ChevronRight className="size-6 text-[#090a0a]" strokeWidth={2} />
      </button>
    </div>
  )
}
