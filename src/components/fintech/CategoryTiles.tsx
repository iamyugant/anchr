import { Car, Home } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

import { routes } from '@/lib/routes'
import { usePrototype } from '@/prototype/PrototypeProvider'

function CategoryCard({
  label,
  icon: Icon,
  color,
  badge,
  onClick,
}: {
  label: string
  icon: typeof Car
  color: string
  badge?: string
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      // w-full: Cars sits in a block wrapper (room for its badge), where flex-1 does
      // nothing; with only absolute children the button would collapse to 0 width.
      className="relative h-[82px] w-full flex-1 overflow-hidden rounded-2xl text-left transition-transform active:scale-[0.98]"
      style={{ backgroundColor: color }}
    >
      <div className="absolute -right-6 -top-6 size-24 rounded-full bg-black/10" />
      <Icon className="absolute left-[15px] top-[10px] size-10 text-white" strokeWidth={1.5} />
      <p className="absolute bottom-[11px] left-[13px] text-[18px] font-medium leading-[18px] text-white">
        {label}
      </p>
      {badge && (
        <span className="absolute -right-1 -top-1 flex size-[18px] items-center justify-center rounded-full border-2 border-white bg-[#0F766E] text-[9px] font-medium text-white">
          {badge}
        </span>
      )}
    </button>
  )
}

export function CategoryTiles() {
  const navigate = useNavigate()
  const { cars } = usePrototype()

  return (
    <div className="flex items-end gap-2 px-4">
      <div className="relative flex-1 pt-1.5">
        <CategoryCard
          label="Cars"
          icon={Car}
          color="#D97706"
          badge={cars.length > 0 ? String(cars.length) : undefined}
          onClick={() => navigate(routes.cars)}
        />
      </div>
      <CategoryCard
        label="Houses"
        icon={Home}
        color="#0F766E"
        onClick={() => navigate(routes.houses)}
      />
    </div>
  )
}
