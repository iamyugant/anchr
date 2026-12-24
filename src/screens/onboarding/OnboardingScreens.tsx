import { checkPasskey } from '@/lib/passkey'
import { useBackState } from '@/lib/back'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { ArrowUpRight, Lock, Snowflake, Fingerprint } from 'lucide-react'

import { AnchorLogo } from '@/components/fintech/icons/AnchorLogo'
import { usePageActive } from '@/components/app/motion'
import { Keypad } from '@/components/app/money'
import { Button, Field, Screen, StatusBar } from '@/components/app/ui'
import { cn } from '@/lib/utils'
import { routes } from '@/lib/routes'
import { US_PHONE_PLACEHOLDER, US_PHONE_PREFIX, formatUSPhoneInput, isValidUSPhone } from '@/lib/phone'
import { usePrototype } from '@/prototype/PrototypeProvider'
import { useToast } from '@/prototype/ToastProvider'

export function PinPad({ title, subtitle, error, onComplete }: { title: string; subtitle?: string; error?: string; onComplete: (pin: string) => void }) {
  const [pin, setPin] = useState('')
  const current = useRef('')

  const set = (next: string) => {
    current.current = next
    setPin(next)
  }
  const press = (key: string) => {
    if (key === 'del') return set(current.current.slice(0, -1))
    if (current.current.length >= 4) return
    const next = current.current + key
    set(next)
    // Let the last dot fill before moving on.
    if (next.length === 4) setTimeout(() => onComplete(next), 180)
  }

  useEffect(() => {
    if (!error) return
    const t = setTimeout(() => set(''), 420)
    return () => clearTimeout(t)
  }, [error])

  return (
    <div className="pin-entry flex h-full flex-col">
      <div className="flex flex-1 flex-col items-center justify-center text-center">
        <h2 className="text-[24px] font-semibold tracking-tight">{title}</h2>
        {subtitle && <p className="mt-2 text-[14px] text-ink-2">{subtitle}</p>}
        <div role="status" aria-label={`${pin.length} of 4 digits entered`} className={cn('mt-8 flex gap-5', error && 'shake')}>
          {[0, 1, 2, 3].map((i) => (
            <span key={i} className={cn('size-4 rounded-full transition-[transform,background-color] duration-150', error ? 'bg-neg' : i < pin.length ? 'scale-110 bg-brand' : 'scale-90 bg-sunken')} />
          ))}
        </div>
        <p role="alert" className="mt-3 h-5 text-[13px] font-medium text-neg">{error}</p>
      </div>
      <Keypad decimal={false} onKey={press} />
    </div>
  )
}

export function SplashScreen() {
  const navigate = useNavigate()
  const active = usePageActive()
  const { isAuthenticated, hasSeenWalkthrough } = usePrototype()
  const next = hasSeenWalkthrough ? routes.signIn : routes.walkthrough

  useEffect(() => {
    if (!active || isAuthenticated) return
    const t = setTimeout(() => navigate(next), 2500)
    return () => clearTimeout(t)
  }, [active, isAuthenticated, navigate, next])

  return (
    <div className="on-dark relative flex h-full flex-col overflow-hidden bg-brand-night text-white">
      <StatusBar light />
      <span aria-hidden className="absolute left-1/2 top-[38%] size-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgb(20_184_166/0.4),transparent)]" />
      <div className="stagger relative flex flex-1 flex-col items-center justify-center">
        <div className="seal"><AnchorLogo size="xl" variant="light" /></div>
        <h1 style={{ '--i': 3 } as React.CSSProperties} className="mt-8 text-[40px] font-semibold tracking-tight">anchr</h1>
        <p style={{ '--i': 5 } as React.CSSProperties} className="mt-1 text-[15px] text-white/70">Practice banking. No real money.</p>
      </div>
      <div className="relative px-4 pb-[max(2.5rem,env(safe-area-inset-bottom))]">
        <Button tone="light" onClick={() => navigate(next)}>Get started</Button>
      </div>
    </div>
  )
}

const slides = [
  { title: 'Send it with a slide', desc: 'Pick a person, type an amount, slide to confirm.', icon: ArrowUpRight },
  { title: 'Freeze a card in a tap', desc: 'Turn your card off and back on whenever you like.', icon: Snowflake },
  { title: 'Locked with your PIN', desc: 'Four digits to get in, and a list of signed in devices.', icon: Lock },
]

export function WalkthroughScreen() {
  const navigate = useNavigate()
  const { completeWalkthrough } = usePrototype()
  const scroller = useRef<HTMLDivElement>(null)
  const [step, setStep] = useState(0)

  const finish = () => {
    completeWalkthrough()
    navigate(routes.signIn)
  }
  const next = () => {
    const el = scroller.current
    if (step === slides.length - 1 || !el) return finish()
    el.scrollTo({ left: el.clientWidth * (step + 1), behavior: 'smooth' })
  }

  return (
    <div className="flex h-full flex-col">
      <StatusBar />
      <div className="flex justify-end px-4">
        <button type="button" onClick={finish} className="press hit h-10 rounded-full px-4 text-[14px] font-semibold text-ink-2">Skip</button>
      </div>
      <div ref={scroller} onScroll={(e) => setStep(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))} className="no-scrollbar flex min-h-0 flex-1 snap-x snap-mandatory overflow-x-auto">
        {slides.map(({ title, desc, icon: Icon }, i) => (
          <section key={title} className="flex w-full shrink-0 snap-center flex-col items-center justify-center px-8 text-center">
            <div className={cn('relative flex size-64 items-center justify-center rounded-[48px] bg-brand-night transition-[transform,opacity] duration-500 ease-[var(--ease-out)] [@media(max-height:640px)]:size-36 [@media(max-height:480px)]:hidden shrink-0', step === i ? 'scale-100 opacity-100' : 'scale-90 opacity-50')}>
              <span aria-hidden className="absolute size-44 [@media(max-height:640px)]:size-28 rounded-full border border-mint/20" />
              <span aria-hidden className="absolute size-32 [@media(max-height:640px)]:size-20 rounded-full bg-mint/10" />
              <Icon className="relative size-16 text-mint" strokeWidth={1.6} />
            </div>
            <h2 className="mt-10 [@media(max-height:640px)]:mt-4 text-[28px] font-semibold leading-tight tracking-tight">{title}</h2>
            <p className="mt-3 max-w-[280px] text-[16px] leading-relaxed text-ink-2">{desc}</p>
          </section>
        ))}
      </div>
      <div aria-hidden className="flex justify-center gap-2 py-4">
        {slides.map((s, i) => <span key={s.title} className={cn('size-2 rounded-full transition-[transform,background-color] duration-200', i === step ? 'scale-125 bg-brand' : 'bg-ink-2/30')} />)}
      </div>
      <div className="px-4 pb-[max(2rem,env(safe-area-inset-bottom))]">
        <Button onClick={next}>{step < slides.length - 1 ? 'Next' : 'Continue'}</Button>
      </div>
    </div>
  )
}

export function SignInScreen() {
  const navigate = useNavigate()
  const { hasAccount } = usePrototype()
  const [phone, setPhone] = useState(US_PHONE_PREFIX)
  const valid = isValidUSPhone(phone)

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (valid) navigate(routes.passcode, { state: { phone } })
  }

  return (
    <Screen back={routes.walkthrough} title={hasAccount ? 'Sign in' : 'Sign up'}>
      <form onSubmit={submit} className="flex h-full flex-col">
        <h2 className="mt-4 text-[30px] font-semibold leading-tight tracking-tight">{hasAccount ? 'Welcome back' : 'Create your account'}</h2>
        <p className="mb-8 mt-2 text-[15px] text-ink-2">This is a demo. No verification code is sent.</p>
        <Field label="Phone number" type="tel" inputMode="tel" autoComplete="tel" value={phone} onChange={(e) => setPhone(formatUSPhoneInput(e.target.value))} placeholder={US_PHONE_PLACEHOLDER} />
        <span className="flex-1" />
        <Button type="submit" disabled={!valid} className="mb-2 shrink-0">Continue</Button>
      </form>
    </Screen>
  )
}

export function PasscodeScreen() {
  const navigate = useNavigate()
  const { verifyPin, signIn, setPin, hasAccount, passkey } = usePrototype()
  const { toast } = useToast()
  const phone = (useLocation().state as { phone?: string } | null)?.phone ?? ''
  const [signup] = useState(!hasAccount)
  const [again, openAgain, leaveAgain] = useBackState<boolean>('pinAgain')
  const [draft, setDraft] = useState('')
  const confirming = !!again && !!draft
  const [error, setError] = useState('')
  const [attempts, setAttempts] = useState(0)

  const fail = (message: string) => {
    setError(message)
    setTimeout(() => setError(''), 1400)
  }

  const unlock = async () => {
    try {
      if (!(await checkPasskey(passkey!))) return
      signIn(phone)
      toast('Welcome back', 'success')
      navigate(routes.main)
    } catch {
      fail('Device unlock failed. Enter your PIN.')
    }
  }

  const complete = (pin: string) => {
    if (signup && !confirming) {
      setDraft(pin)
      return openAgain(true)
    }
    if (signup && pin !== draft) {
      leaveAgain()
      return toast('PINs did not match. Start again.', 'error')
    }
    if (!signup && !verifyPin(pin)) {
      setAttempts((a) => a + 1)
      return fail('Incorrect PIN. Try again.')
    }
    if (signup) setPin(pin)
    signIn(phone)
    toast(signup ? 'Account created' : 'Welcome back', 'success')
    navigate(routes.main)
  }

  return (
    <Screen back={routes.signIn} title={signup ? 'Set up PIN' : 'Enter PIN'}>
      <PinPad
        key={confirming ? 'confirm' : 'first'}
        title={!signup ? 'Enter your PIN' : confirming ? 'Confirm your PIN' : 'Create a 4-digit PIN'}
        subtitle={!signup ? (attempts >= 3 ? 'Forgot it? Clear this site’s data to start over.' : undefined) : confirming ? 'Enter the same PIN again' : 'Do not use your real bank PIN'}
        error={error}
        onComplete={complete}
      />
      {!signup && passkey && (
        <Button tone="quiet" className="mt-3" onClick={() => void unlock()}><Fingerprint className="size-5" /> Use Face ID or fingerprint</Button>
      )}
    </Screen>
  )
}
