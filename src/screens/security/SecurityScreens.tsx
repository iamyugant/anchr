import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Bell, BellOff, Smartphone } from 'lucide-react'

import { NavHeader } from '@/components/fintech/layout/NavHeader'
import { ScreenBody, ScreenFooter, ScreenShell } from '@/components/fintech/layout/ScreenShell'
import { EmptyState, PrimaryButton } from '@/components/fintech/ui/Primitives'
import { routes } from '@/lib/routes'
import { usePrototype } from '@/prototype/PrototypeProvider'
import { useToast } from '@/prototype/ToastProvider'
import { PinPad } from '@/screens/onboarding/OnboardingScreens'

export function SessionsScreen() {
  const navigate = useNavigate()
  const { sessions, terminateSession } = usePrototype()
  const { toast } = useToast()

  return (
    <ScreenShell
      header={
        <NavHeader
          title="Active sessions"
          backTo={routes.settings}
          rightAction={
            <button
              type="button"
              onClick={() => navigate(routes.paidServices)}
              className="px-1 text-[14px] font-medium text-fir"
            >
              Services
            </button>
          }
        />
      }
    >
      <p className="px-5 py-2 text-[12px] font-medium uppercase tracking-wide text-ink-subtle">
        Profile information
      </p>
      {sessions.length === 0 ? (
        <EmptyState
          icon={<Smartphone className="size-6" strokeWidth={2} />}
          title="No active sessions"
          description="Devices signed in to your account will appear here."
        />
      ) : (
        sessions.map((s) => (
          <div key={s.id} className="border-b border-line/50 px-5 py-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <p className="font-medium">{s.device}</p>
                <p className="mt-1 text-[12px] leading-relaxed text-ink-subtle">{s.location}</p>
              </div>
              {s.active ? (
                <span className="mt-1 size-2 shrink-0 rounded-full bg-fir" />
              ) : (
                <span className="shrink-0 text-[14px] text-ink-subtle">{s.time}</span>
              )}
            </div>
            {s.active && (
              <PrimaryButton
                className="mt-3 h-11 w-full text-[14px]"
                onClick={() => {
                  terminateSession(s.id)
                  toast('Session terminated', 'success')
                }}
              >
                Terminate session
              </PrimaryButton>
            )}
          </div>
        ))
      )}
    </ScreenShell>
  )
}

export function PaidServicesScreen() {
  const [services, setServices] = useState([
    { id: '1', name: 'Traffic fines', paid: true, cost: "1000 so'm" },
    { id: '2', name: 'Parking', paid: false, cost: "500 so'm" },
  ])

  return (
    <ScreenShell header={<NavHeader title="Paid services" backTo={routes.sessions} />}>
      {services.map((s) => (
        <button
          key={s.id}
          type="button"
          onClick={() =>
            setServices((prev) =>
              prev.map((x) => (x.id === s.id ? { ...x, paid: !x.paid } : x)),
            )
          }
          className="mx-4 mt-3 block w-[calc(100%-2rem)] rounded-2xl border border-line/50 p-4 text-left transition-colors active:bg-bone-soft"
        >
          <div className="flex items-center justify-between">
            <p className="font-medium">{s.name}</p>
            <div
              className={`relative h-8 w-14 rounded-full transition-colors ${s.paid ? 'bg-fir' : 'bg-bone'}`}
            >
              <div
                className={`absolute top-0.5 size-7 rounded-full bg-paper shadow transition-transform ${s.paid ? 'translate-x-6' : 'translate-x-0.5'}`}
              />
            </div>
          </div>
          <p className="mt-2 text-[12px] text-ink-subtle">Cost: {s.cost}</p>
        </button>
      ))}
    </ScreenShell>
  )
}

export function ChangePinScreen() {
  const navigate = useNavigate()
  const { setPin, verifyPin } = usePrototype()
  const { toast } = useToast()
  const [step, setStep] = useState<'current' | 'new' | 'confirm'>('current')
  const [newPin, setNewPin] = useState('')
  const [error, setError] = useState(false)

  const titles = { current: 'Enter current PIN', new: 'Enter new PIN', confirm: 'Confirm new PIN' }

  return (
    <ScreenShell variant="fixed" header={<NavHeader title="Change PIN" backTo={routes.settings} />}>
      <ScreenBody className="overflow-hidden">
        <PinPad
          title={titles[step]}
          error={error}
          onComplete={(pin) => {
            if (step === 'current') {
              if (verifyPin(pin)) setStep('new')
              else {
                setError(true)
                setTimeout(() => setError(false), 500)
              }
            } else if (step === 'new') {
              setNewPin(pin)
              setStep('confirm')
            } else if (pin === newPin) {
              setPin(pin)
              toast('PIN updated', 'success')
              navigate(routes.settings)
            } else {
              setError(true)
              setTimeout(() => setError(false), 500)
              setStep('new')
            }
          }}
        />
      </ScreenBody>
    </ScreenShell>
  )
}

export function SilentModeScreen() {
  const navigate = useNavigate()
  const { silentMode, toggleSilentMode } = usePrototype()
  const { toast } = useToast()

  return (
    <ScreenShell variant="fixed" header={<NavHeader title="Silent mode" backTo={routes.settings} />}>
      <ScreenBody className="items-center justify-center px-8 text-center">
        <div
          className={`flex size-24 items-center justify-center rounded-full ${silentMode ? 'bg-fir' : 'bg-bone-soft'}`}
        >
          {silentMode ? (
            <BellOff className="size-10 text-bone" strokeWidth={1.5} />
          ) : (
            <Bell className="size-10 text-fir" strokeWidth={1.5} />
          )}
        </div>
        <h2 className="mt-6 text-[20px] font-bold">
          {silentMode ? 'Silent mode active' : 'Silent mode off'}
        </h2>
        <p className="mt-2 text-[15px] leading-relaxed text-ink-subtle">
          {silentMode
            ? 'Notifications are paused until you turn silent mode off.'
            : 'Pause notifications for a set time.'}
        </p>
      </ScreenBody>
      <ScreenFooter>
        <PrimaryButton
          fullWidth
          onClick={() => {
            toggleSilentMode()
            toast(silentMode ? 'Silent mode off' : 'Silent for 1 hour', 'success')
            if (silentMode) navigate(routes.settings)
          }}
        >
          {silentMode ? 'Turn off silent mode' : 'Enable for 1 hour'}
        </PrimaryButton>
      </ScreenFooter>
    </ScreenShell>
  )
}
