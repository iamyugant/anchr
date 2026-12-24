import { useBack, useBackState } from '@/lib/back'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Bell, BellOff, Smartphone } from 'lucide-react'

import { Button, EmptyState, Group, Screen, Toggle } from '@/components/app/ui'
import { cn } from '@/lib/utils'
import { routes } from '@/lib/routes'
import { usePrototype } from '@/prototype/PrototypeProvider'
import { useToast } from '@/prototype/ToastProvider'
import { PinPad } from '@/screens/onboarding/OnboardingScreens'

export function SessionsScreen() {
  const navigate = useNavigate()
  const { sessions, terminateSession } = usePrototype()
  const { toast } = useToast()
  return (
    <Screen back={routes.secure} title="Active sessions" action={<button type="button" onClick={() => navigate(routes.paidServices)} className="press hit hit-tall rounded-full bg-surface px-3 py-2 text-[13px] font-semibold">Services</button>}>
      {sessions.length === 0 && <EmptyState icon={<Smartphone className="size-6" />} title="No active sessions" description="Signed in devices appear here." />}
      <div className="space-y-3">
        {sessions.map((s) => (
          <article key={s.id} className="rounded-3xl bg-surface p-4">
            <p className="text-[15px] font-semibold">{s.device}</p>
            <p className="mt-0.5 text-[13px] text-ink-2">{s.location}</p>
            <p className={cn('mt-1 text-[13px] font-medium', s.active ? 'text-pos' : 'text-ink-2')}>{s.active ? 'Active now' : `Last seen ${s.time}`}</p>
            {s.active && (
              <Button
                tone="quiet"
                className="mt-3 h-11 text-[14px] text-neg"
                onClick={() => {
                  terminateSession(s.id)
                  toast('Session ended', 'success')
                }}
              >
                End session
              </Button>
            )}
          </article>
        ))}
      </div>
    </Screen>
  )
}

export function PaidServicesScreen() {
  const [services, setServices] = useState([
    { id: '1', name: 'Traffic fines', on: true, cost: '$4.00 a month' },
    { id: '2', name: 'Parking', on: false, cost: '$2.00 a month' },
  ])
  return (
    <Screen back={routes.sessions} title="Paid services">
      <Group className="mt-0">
        {services.map((s) => (
          <label key={s.id} className="cursor-pointer flex items-center gap-3 px-4 py-4">
            <span className="flex-1">
              <span className="block text-[15px] font-medium">{s.name}</span>
              <span className="block text-[13px] text-ink-2">{s.cost}</span>
            </span>
            <Toggle label={s.name} checked={s.on} onChange={() => setServices((all) => all.map((x) => (x.id === s.id ? { ...x, on: !x.on } : x)))} />
          </label>
        ))}
      </Group>
    </Screen>
  )
}

export function ChangePinScreen() {
  const { setPin, verifyPin } = usePrototype()
  const { toast } = useToast()
  const [newStep, openNew] = useBackState<boolean>('pinNew')
  const [confirmStep, openConfirm, leaveConfirm] = useBackState<boolean>('pinConfirm')
  // History survives a reload, so the current PIN has to have been checked on this visit.
  const [verified, setVerified] = useState(false)
  const step = verified && confirmStep ? 'confirm' : verified && newStep ? 'new' : 'current'
  const back = useBack(routes.secure)
  const [next, setNext] = useState('')
  const [error, setError] = useState('')
  const titles = { current: 'Enter current PIN', new: 'Enter new PIN', confirm: 'Confirm new PIN' }

  const fail = (message: string) => {
    setError(message)
    setTimeout(() => setError(''), 1200)
  }

  return (
    <Screen back={routes.secure} title="Change PIN">
      <PinPad
        key={step}
        title={titles[step]}
        error={error}
        onComplete={(pin) => {
          if (step === 'current') {
            if (verifyPin(pin)) {
              setVerified(true)
              openNew(true)
            }
            else fail('Incorrect PIN. Try again.')
          } else if (step === 'new') {
            setNext(pin)
            openConfirm(true)
          } else if (pin === next) {
            setPin(pin)
            toast('PIN updated', 'success')
            back(3)
          } else {
            leaveConfirm()
            toast('PINs did not match', 'error')
          }
        }}
      />
    </Screen>
  )
}

export function SilentModeScreen() {
  const { silentMode, toggleSilentMode } = usePrototype()
  const { toast } = useToast()
  const Icon = silentMode ? BellOff : Bell
  return (
    <Screen
      back={routes.secure}
      title="Silent mode"
      footer={
        <Button
          tone={silentMode ? 'quiet' : 'primary'}
          onClick={() => {
            toggleSilentMode(silentMode ? undefined : new Date(Date.now() + 3_600_000))
            toast(silentMode ? 'Silent mode off' : 'Silent mode on', 'success')
          }}
        >
          {silentMode ? 'Turn off silent mode' : 'Turn on silent mode'}
        </Button>
      }
    >
      <div className="flex h-full flex-col items-center justify-center text-center">
        <span key={String(silentMode)} className={cn('pop flex size-28 items-center justify-center rounded-full', silentMode ? 'bg-brand text-white' : 'bg-surface text-brand')}>
          <Icon className="size-11" />
        </span>
        <p className="mt-6 text-[22px] font-semibold tracking-tight">{silentMode ? 'Alerts are muted' : 'Alerts are on'}</p>
        <p className="mt-2 max-w-[260px] text-[14px] text-ink-2">Silent mode pauses notifications until you turn it off.</p>
      </div>
    </Screen>
  )
}
