import { Plus } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

import { routes } from '@/lib/routes'
import { formatUSPhoneDisplay } from '@/lib/phone'
import { usePrototype } from '@/prototype/PrototypeProvider'

function BeelineLogo() {
  return (
    <div className="flex size-9 items-center justify-center overflow-hidden rounded-full border border-black/10">
      <div
        className="size-full"
        style={{
          background: `repeating-linear-gradient(0deg, #ffc400 0px, #ffc400 4px, #111 4px, #111 8px)`,
        }}
      />
    </div>
  )
}

function MobiuzLogo() {
  return <span className="text-sm font-bold tracking-tight text-[#e30613]">mobiuz</span>
}

export function ServicesRow() {
  const navigate = useNavigate()
  const { savedPayments } = usePrototype()

  return (
    // shrink-0: as an overflow container inside ScreenBody's flex column, this row
    // could otherwise be squeezed to its padding height and clip every item.
    <div className="shrink-0 overflow-x-auto pb-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      <div className="flex w-max gap-2 px-4 py-2.5">
        {savedPayments.map((service) => (
          <button
            key={service.id}
            type="button"
            onClick={() =>
              navigate(routes.pay, { state: { recipient: service.number, label: service.label } })
            }
            className="flex h-[70px] w-[105px] shrink-0 flex-col items-center justify-start gap-2 pt-2 transition-opacity active:opacity-60"
          >
            {service.provider === 'mobiuz' ? <MobiuzLogo /> : <BeelineLogo />}
            <span className="whitespace-nowrap text-center text-[11px] font-semibold leading-none text-ink">
              {formatUSPhoneDisplay(service.number)}
            </span>
          </button>
        ))}
        <button
          type="button"
          aria-label="Add service"
          onClick={() => navigate(routes.savedPayments)}
          className="flex h-[70px] w-[105px] shrink-0 items-center justify-center transition-opacity active:opacity-60"
        >
          <span className="flex size-[22px] items-center justify-center rounded-full border border-ink">
            <Plus className="size-3.5 text-ink" strokeWidth={2} />
          </span>
        </button>
      </div>
    </div>
  )
}
