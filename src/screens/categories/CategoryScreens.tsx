import { useBack } from '@/lib/back'
import { share } from '@/lib/share'
import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Award, Car, Copy, Home, Plus, Share, Users } from 'lucide-react'

import { Button, EmptyState, Field, Group, IconButton, Row, Screen, Needed } from '@/components/app/ui'
import { routes } from '@/lib/routes'
import { usePrototype } from '@/prototype/PrototypeProvider'
import { useToast } from '@/prototype/ToastProvider'

export function CarsScreen() {
  const navigate = useNavigate()
  const { cars } = usePrototype()
  return (
    <Screen back={routes.main} title="My cars" action={<IconButton label="Add car" onClick={() => navigate(routes.addCar)}><Plus className="size-5" /></IconButton>}>
      {cars.length === 0 ? (
        <EmptyState icon={<Car className="size-6" />} title="No cars yet" description="Tap + to add a vehicle." />
      ) : (
        <Group className="mt-0">
          {cars.map((car) => (
            <Row key={car.id} icon={<Car className="size-[18px]" />} label={car.name} detail={car.plate} onClick={() => navigate(`/cars/${car.id}`)} />
          ))}
        </Group>
      )}
    </Screen>
  )
}

export function AddCarScreen() {
  const back = useBack(routes.cars)
  const { addCar } = usePrototype()
  const { toast } = useToast()
  const [name, setName] = useState('')
  const [plate, setPlate] = useState('')
  return (
    <Screen
      back={routes.cars}
      title="Add car"
      footer={
        <>
          <Needed items={[!name.trim() && 'a car name', !plate.trim() && 'a plate number']} />
          <Button
            disabled={!name.trim() || !plate.trim()}
            onClick={() => {
              addCar({ name: name.trim(), plate: plate.trim() })
              toast('Car added', 'success')
              back()
            }}
          >
            Add car
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <Field label="Car name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Toyota Camry" autoCapitalize="words" autoComplete="off" maxLength={40} />
        <Field label="Plate number" value={plate} onChange={(e) => setPlate(e.target.value)} placeholder="CA 8ABC123" autoCapitalize="characters" autoComplete="off" spellCheck={false} maxLength={12} />
      </div>
    </Screen>
  )
}

export function CarDetailScreen() {
  const { id } = useParams()
  const navigate = useNavigate()
  const car = usePrototype().cars.find((c) => c.id === id)
  return (
    <Screen back={routes.cars} title={car?.name ?? 'Car'} footer={car && <Button onClick={() => navigate(routes.pay)}>Pay for this car</Button>}>
      {car ? (
        <div className="pop flex flex-col items-center rounded-[32px] bg-surface px-6 py-12">
          <span className="flex size-24 items-center justify-center rounded-full bg-mint text-brand-deep"><Car className="size-11" /></span>
          <p className="mt-5 text-[22px] font-semibold">{car.name}</p>
          <p className="mt-3 rounded-xl border-2 border-ink px-4 py-1.5 text-[18px] font-semibold tracking-widest">{car.plate}</p>
        </div>
      ) : (
        <EmptyState icon={<Car className="size-6" />} title="Car not found" description="It may have been removed." />
      )}
    </Screen>
  )
}

export function HousesScreen() {
  const navigate = useNavigate()
  const { houses } = usePrototype()
  return (
    <Screen back={routes.main} title="My houses">
      <Group className="mt-0">
        {houses.map((h) => (
          <Row key={h.id} icon={<Home className="size-[18px]" />} label={h.name} detail={h.address} onClick={() => navigate(routes.pay)} />
        ))}
      </Group>
    </Screen>
  )
}

export function AwardsScreen() {
  return (
    <Screen back={routes.main} title="Awards">
      <div className="on-dark rounded-[32px] bg-brand-night p-6 text-white">
        <p className="text-[14px] text-white/70">Your rank this month</p>
        <p className="mt-1 text-[56px] font-semibold leading-none tracking-tight">#12</p>
        <p className="mt-2 text-[14px] text-mint">1,240 points</p>
      </div>
      <Group title="Badges">
        {['Gold badge', 'Referral champion', 'Early adopter'].map((badge) => (
          <Row key={badge} icon={<Award className="size-[18px]" />} label={badge} />
        ))}
      </Group>
    </Screen>
  )
}

export function BonusesScreen() {
  const navigate = useNavigate()
  const { bonuses } = usePrototype()
  return (
    <Screen back={routes.main} title="Bonuses" footer={<Button onClick={() => navigate(routes.invite)}>Earn more coins</Button>}>
      <div className="pop flex flex-col items-center rounded-[32px] bg-surface py-14">
        <p className="text-[72px] font-semibold leading-none tracking-tight text-brand">{bonuses}</p>
        <p className="mt-3 text-[14px] text-ink-2">bonus coins</p>
      </div>
    </Screen>
  )
}

export function InviteScreen() {
  const { inviteFriend, bonuses } = usePrototype()
  const { toast } = useToast()
  const link = 'https://anchr.app/invite/ABC123'

  const canShare = typeof navigator.share === 'function'

  const send = async () => {
    const result = await share({ title: 'anchr', text: 'Try anchr', url: link })
    if (result === 'failed') return toast('Could not share the link', 'error')
    if (result === 'cancelled') return
    inviteFriend()
    toast(result === 'shared' ? 'Shared, 100 coins added' : 'Link copied, 100 coins added', 'success')
  }

  return (
    <Screen back={routes.main} title="Invite friends" footer={<Button onClick={send}>{canShare ? <><Share className="size-4" /> Share link</> : <><Copy className="size-4" /> Copy link</>}</Button>}>
      <div className="flex flex-col items-center rounded-[32px] bg-surface px-6 py-10 text-center">
        <span className="flex size-20 items-center justify-center rounded-full bg-mint text-brand-deep"><Users className="size-9" /></span>
        <p className="mt-5 text-[20px] font-semibold tracking-tight">Share your link, earn coins</p>
        <p className="mt-4 rounded-full bg-canvas px-4 py-2 text-[14px]">anchr.app/invite/ABC123</p>
        <p className="mt-4 text-[14px] text-ink-2">Coins so far <b className="text-ink">{bonuses}</b></p>
      </div>
    </Screen>
  )
}
