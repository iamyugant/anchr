import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Car, Home, Plus } from 'lucide-react'

import { NavHeader } from '@/components/fintech/layout/NavHeader'
import { ScreenBody, ScreenFooter, ScreenShell } from '@/components/fintech/layout/ScreenShell'
import { EmptyState, ListRow, PrimaryButton } from '@/components/fintech/ui/Primitives'
import { routes } from '@/lib/routes'
import { usePrototype } from '@/prototype/PrototypeProvider'
import { useToast } from '@/prototype/ToastProvider'

export function CarsScreen() {
  const navigate = useNavigate()
  const { cars } = usePrototype()

  return (
    <ScreenShell
      header={
        <NavHeader
          title="My cars"
          backTo={routes.main}
          rightAction={
            <button
              type="button"
              aria-label="Add car"
              onClick={() => navigate(routes.addCar)}
              className="flex size-10 items-center justify-center text-[#0F766E]"
            >
              <Plus className="size-5" />
            </button>
          }
        />
      }
    >
      {cars.length === 0 ? (
        <EmptyState
          icon={<Car className="size-6" strokeWidth={2} />}
          title="No cars yet"
          description="Tap + to add a vehicle and manage parking or toll payments."
        />
      ) : (
        cars.map((car) => (
          <ListRow
            key={car.id}
            label={car.name}
            value={car.plate}
            icon={<Car className="size-5 text-[#f97316]" />}
            onClick={() => navigate(`/cars/${car.id}`)}
          />
        ))
      )}
    </ScreenShell>
  )
}

export function AddCarScreen() {
  const navigate = useNavigate()
  const { addCar } = usePrototype()
  const { toast } = useToast()
  const [name, setName] = useState('')
  const [plate, setPlate] = useState('')

  return (
    <ScreenShell variant="fixed" header={<NavHeader title="Add car" backTo={routes.cars} />}>
      <ScreenBody className="px-6 pt-6">
        <label className="block">
          <span className="text-[12px] font-semibold uppercase tracking-wide text-[#979c9e]">Car name</span>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="mt-2 w-full rounded-xl border border-[#e5e8ea] bg-[#f9fafb] px-4 py-3.5 text-[18px] outline-none focus:border-[#0F766E] focus:bg-white"
            placeholder="Toyota Camry"
          />
        </label>
        <label className="mt-6 block">
          <span className="text-[12px] font-semibold uppercase tracking-wide text-[#979c9e]">Plate number</span>
          <input
            value={plate}
            onChange={(e) => setPlate(e.target.value)}
            className="mt-2 w-full rounded-xl border border-[#e5e8ea] bg-[#f9fafb] px-4 py-3.5 text-[18px] outline-none focus:border-[#0F766E] focus:bg-white"
            placeholder="01 A 123 AA"
          />
        </label>
      </ScreenBody>
      <ScreenFooter>
        <PrimaryButton
          fullWidth
          disabled={!name || !plate}
          onClick={() => {
            addCar({ name, plate })
            toast('Car added', 'success')
            navigate(routes.cars)
          }}
        >
          Add car
        </PrimaryButton>
      </ScreenFooter>
    </ScreenShell>
  )
}

export function CarDetailScreen() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { cars } = usePrototype()
  const car = cars.find((c) => c.id === id)

  if (!car) {
    return (
      <ScreenShell header={<NavHeader title="Car" backTo={routes.cars} />}>
        <p className="p-8 text-center text-[#979c9e]">Car not found</p>
      </ScreenShell>
    )
  }

  return (
    <ScreenShell variant="fixed" header={<NavHeader title={car.name} backTo={routes.cars} />}>
      <ScreenBody className="items-center px-8 pt-10">
        <div className="flex size-24 items-center justify-center rounded-3xl bg-[#fff7ed]">
          <Car className="size-12 text-[#f97316]" />
        </div>
        <h2 className="mt-6 text-[22px] font-bold">{car.name}</h2>
        <p className="mt-2 text-[#979c9e]">{car.plate}</p>
      </ScreenBody>
      <ScreenFooter>
        <PrimaryButton fullWidth onClick={() => navigate(routes.pay)}>
          Pay for car
        </PrimaryButton>
      </ScreenFooter>
    </ScreenShell>
  )
}

export function HousesScreen() {
  const navigate = useNavigate()
  const { houses } = usePrototype()

  return (
    <ScreenShell header={<NavHeader title="My houses" backTo={routes.main} />}>
      {houses.map((house) => (
        <ListRow
          key={house.id}
          label={house.name}
          value={house.address}
          icon={<Home className="size-5 text-[#0F766E]" />}
          onClick={() => navigate(routes.pay)}
        />
      ))}
    </ScreenShell>
  )
}

export function AwardsScreen() {
  return (
    <ScreenShell header={<NavHeader title="Awards" backTo={routes.main} />}>
      <div className="p-4">
        <div className="rounded-2xl bg-gradient-to-br from-[#0F766E] to-[#14B8A6] p-6 text-white">
          <p className="text-[14px] opacity-80">Your rank</p>
          <p className="mt-1 text-[48px] font-bold leading-none">#12</p>
          <p className="mt-2 text-[14px] opacity-80">1,240 points this month</p>
        </div>
        {['Gold badge', 'Referral champion', 'Early adopter'].map((badge) => (
          <div key={badge} className="mt-3 flex items-center gap-3 rounded-xl bg-[#f2f4f5] p-4">
            <span className="text-2xl">🏆</span>
            <span className="font-medium">{badge}</span>
          </div>
        ))}
      </div>
    </ScreenShell>
  )
}

export function BonusesScreen() {
  const { bonuses } = usePrototype()
  return (
    <ScreenShell header={<NavHeader title="Bonuses" backTo={routes.main} />}>
      <div className="flex flex-col items-center px-8 py-20">
        <p className="text-[64px] font-bold leading-none text-[#0F766E]">{bonuses}</p>
        <p className="mt-3 text-[#979c9e]">Total bonus coins</p>
      </div>
    </ScreenShell>
  )
}

export function InviteScreen() {
  const { inviteFriend, bonuses } = usePrototype()
  const { toast } = useToast()
  const inviteLink = 'https://anchr.app/invite/ABC123'

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(inviteLink)
      inviteFriend()
      toast('Link copied! +100 coins earned', 'success')
    } catch {
      inviteFriend()
      toast('Link copied! +100 coins earned', 'success')
    }
  }

  return (
    <ScreenShell variant="fixed" header={<NavHeader title="Invite friends" backTo={routes.main} />}>
      <ScreenBody className="items-center px-8 pt-10 text-center">
        <p className="text-[18px] leading-relaxed">Share your link and earn coins when friends join!</p>
        <div className="mt-8 w-full rounded-xl bg-[#F5F5F4] px-4 py-3 font-mono text-[14px] text-[#1C1917]">
          anchr.app/invite/ABC123
        </div>
        <p className="mt-4 text-[14px] text-[#78716C]">Current bonuses: {bonuses}</p>
      </ScreenBody>
      <ScreenFooter>
        <PrimaryButton fullWidth onClick={copyLink}>
          Copy link & earn (+100)
        </PrimaryButton>
      </ScreenFooter>
    </ScreenShell>
  )
}
