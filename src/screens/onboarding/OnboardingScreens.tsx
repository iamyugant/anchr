import { CreditCard, ShieldCheck, Zap } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'

import { AnchorLogo } from '@/components/fintech/icons/AnchorLogo'
import { NavHeader, OnboardingHeader } from '@/components/fintech/layout/NavHeader'
import { ScreenBody, ScreenFooter, ScreenShell } from '@/components/fintech/layout/ScreenShell'
import { PrimaryButton } from '@/components/fintech/ui/Primitives'
import { routes } from '@/lib/routes'
import {
  US_PHONE_PLACEHOLDER,
  US_PHONE_PREFIX,
  formatUSPhoneInput,
  isValidUSPhone,
} from '@/lib/phone'
import { usePrototype } from '@/prototype/PrototypeProvider'
import { useToast } from '@/prototype/ToastProvider'

export function PinPad({
  title,
  subtitle,
  length = 4,
  error,
  onComplete,
}: {
  title: string
  subtitle?: string
  length?: number
  error?: boolean
  onComplete: (pin: string) => void
}) {
  const [pin, setPin] = useState('')

  const press = (digit: string) => {
    if (pin.length >= length) return
    const next = pin + digit
    setPin(next)
    if (next.length === length) {
      // Defer so the last dot renders before advancing
      setTimeout(() => onComplete(next), 150)
    }
  }

  const backspace = () => setPin((p) => p.slice(0, -1))

  useEffect(() => {
    if (error) {
      const t = setTimeout(() => setPin(''), 450)
      return () => clearTimeout(t)
    }
  }, [error])

  return (
    <div className="flex min-h-0 flex-1 flex-col px-4 pb-2 pt-4">
      <div className="shrink-0 text-center">
        <h1 className="text-[22px] font-bold leading-tight">{title}</h1>
        {subtitle && <p className="mt-2 text-[14px] text-ink-subtle">{subtitle}</p>}
        <div className={`mt-8 flex justify-center gap-4 ${error ? 'animate-[shake_0.4s_ease-in-out]' : ''}`}>
          {Array.from({ length }).map((_, i) => (
            <div
              key={i}
              className={`size-[14px] rounded-full transition-all duration-150 ${
                i < pin.length ? 'scale-110 bg-fir' : 'bg-bone'
              } ${error ? 'bg-danger' : ''}`}
            />
          ))}
        </div>
        {error && <p className="mt-3 text-[13px] font-medium text-danger">Incorrect PIN. Try again.</p>}
      </div>

      <div className="mt-auto grid grid-cols-3 gap-1.5 pb-2">
        {['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '⌫'].map((key) =>
          key === '' ? (
            <div key="empty" />
          ) : (
            <button
              key={key}
              type="button"
              onClick={() => (key === '⌫' ? backspace() : press(key))}
              className="flex h-[52px] items-center justify-center rounded-2xl text-[22px] font-medium text-ink transition-colors active:bg-bone"
            >
              {key}
            </button>
          ),
        )}
      </div>
    </div>
  )
}

const SPLASH_AUTO_ADVANCE_MS = 2500

export function SplashScreen() {
  const navigate = useNavigate()
  const { isAuthenticated, hasSeenWalkthrough } = usePrototype()

  useEffect(() => {
    if (isAuthenticated) navigate(routes.main, { replace: true })
  }, [isAuthenticated, navigate])

  const next = hasSeenWalkthrough ? routes.signIn : routes.walkthrough

  // Tapping anywhere (or waiting) advances, same as "Get Started"
  useEffect(() => {
    const t = setTimeout(() => navigate(next), SPLASH_AUTO_ADVANCE_MS)
    return () => clearTimeout(t)
  }, [navigate, next])

  return (
    <ScreenShell
      hideStatusBar
      variant="fixed"
      className="cursor-pointer bg-fir text-paper"
      onClick={() => navigate(next)}
    >
      <ScreenBody className="items-center justify-center px-8">
        <AnchorLogo size="xl" variant="light" />
        <h1 className="mt-8 text-[28px] font-bold">anchr</h1>
        <p className="mt-2 text-[15px] text-paper/70">Version 1.0</p>
      </ScreenBody>
      <ScreenFooter className="border-none bg-transparent">
        <PrimaryButton
          fullWidth
          className="bg-paper text-fir hover:bg-white/90"
        >
          Get Started
        </PrimaryButton>
      </ScreenFooter>
    </ScreenShell>
  )
}

export function WalkthroughScreen() {
  const navigate = useNavigate()
  const { completeWalkthrough } = usePrototype()
  const [step, setStep] = useState(0)
  const slides = [
    { icon: CreditCard, title: 'Manage your money', desc: 'Track balance, cards, and payments in one place.' },
    { icon: Zap, title: 'Pay instantly', desc: 'Send, request, and pay bills with a tap.' },
    { icon: ShieldCheck, title: 'Stay secure', desc: 'PIN protection and session monitoring built in.' },
  ]

  const SlideIcon = slides[step].icon

  return (
    <ScreenShell variant="fixed" header={<OnboardingHeader step={step} total={slides.length} />}>
      <ScreenBody className="items-center justify-center px-6">
        <div className="flex size-44 items-center justify-center rounded-3xl bg-bone-soft">
          <SlideIcon className="size-20 text-fir" strokeWidth={1.25} />
        </div>
        <h2 className="mt-10 text-center text-[24px] font-bold leading-tight">{slides[step].title}</h2>
        <p className="mt-3 max-w-[280px] text-center text-[16px] leading-relaxed text-ink-subtle">
          {slides[step].desc}
        </p>
        <div className="mt-8 flex justify-center gap-2">
          {slides.map((_, i) => (
            <div
              key={i}
              className={`h-2 rounded-full transition-all duration-300 ${
                i === step ? 'w-6 bg-fir' : 'w-2 bg-bone'
              }`}
            />
          ))}
        </div>
      </ScreenBody>
      <ScreenFooter>
        <div className="flex gap-3">
          {step > 0 && (
            <PrimaryButton
              className="flex-1 bg-bone-soft text-ink hover:bg-bone"
              onClick={() => setStep(step - 1)}
            >
              Back
            </PrimaryButton>
          )}
          <PrimaryButton
            fullWidth
            className={step > 0 ? 'flex-[2]' : 'w-full'}
            onClick={() => {
              if (step < slides.length - 1) setStep(step + 1)
              else {
                completeWalkthrough()
                navigate(routes.signIn)
              }
            }}
          >
            {step < slides.length - 1 ? 'Next' : 'Continue'}
          </PrimaryButton>
        </div>
      </ScreenFooter>
    </ScreenShell>
  )
}

export function SignInScreen() {
  const navigate = useNavigate()
  const { hasAccount } = usePrototype()
  const [phone, setPhone] = useState(US_PHONE_PREFIX)

  const isValid = isValidUSPhone(phone)

  return (
    <ScreenShell
      variant="fixed"
      header={
        <>
          <NavHeader title={hasAccount ? 'Sign in' : 'Sign up'} backTo={routes.walkthrough} />
          <OnboardingHeader step={0} total={2} />
        </>
      }
    >
      <ScreenBody className="px-6 pt-4">
        <h1 className="text-[26px] font-bold leading-tight">
          {hasAccount ? 'Welcome back' : 'Create your account'}
        </h1>
        <p className="mt-2 text-[15px] leading-relaxed text-ink-subtle">
          {hasAccount
            ? 'Enter your phone number to sign in'
            : 'Enter your phone number to get started'}
        </p>

        <label className="mt-8 block">
          <span className="text-[12px] font-semibold uppercase tracking-wide text-ink-subtle">
            Phone number
          </span>
          <input
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            value={phone}
            onChange={(e) => setPhone(formatUSPhoneInput(e.target.value))}
            placeholder={US_PHONE_PLACEHOLDER}
            className="mt-3 w-full rounded-xl border border-line bg-surface px-4 py-4 text-[18px] outline-none transition-colors focus:border-fjord focus:bg-paper focus:ring-2 focus:ring-fjord/20"
          />
        </label>

        <p className="mt-4 text-[13px] leading-relaxed text-ink-subtle">
          We&apos;ll verify this number with a one-time code. Standard SMS rates may apply.
        </p>
      </ScreenBody>
      <ScreenFooter>
        <PrimaryButton fullWidth disabled={!isValid} onClick={() => navigate(routes.passcode, { state: { phone } })}>
          Continue
        </PrimaryButton>
      </ScreenFooter>
    </ScreenShell>
  )
}

export function PasscodeScreen() {
  const navigate = useNavigate()
  const { verifyPin, signIn, setPin, hasAccount } = usePrototype()
  const { toast } = useToast()
  const location = useLocation()
  const signupPhone = (location.state as { phone?: string } | null)?.phone ?? ''
  const [error, setError] = useState(false)
  const [attempts, setAttempts] = useState(0)
  const [signupStep, setSignupStep] = useState<'create' | 'confirm'>('create')
  const [draftPin, setDraftPin] = useState('')

  const isSignup = !hasAccount

  return (
    <ScreenShell
      variant="fixed"
      header={
        <>
          <NavHeader title={isSignup ? 'Set up PIN' : 'Enter PIN'} backTo={routes.signIn} />
          <OnboardingHeader step={1} total={2} />
        </>
      }
    >
      <ScreenBody className="min-h-0 overflow-hidden">
        {isSignup ? (
          <PinPad
            key={signupStep}
            title={signupStep === 'create' ? 'Create a 4-digit PIN' : 'Confirm your PIN'}
            subtitle={
              signupStep === 'create'
                ? 'Choose a PIN you will remember'
                : 'Enter the same PIN again to continue'
            }
            error={error}
            onComplete={(pin) => {
              if (signupStep === 'create') {
                setDraftPin(pin)
                setSignupStep('confirm')
                toast('Now confirm your PIN', 'info')
              } else if (pin === draftPin) {
                setPin(pin)
                signIn(signupPhone)
                toast('Account created!', 'success')
                navigate(routes.main)
              } else {
                setError(true)
                setTimeout(() => setError(false), 500)
                setSignupStep('create')
                setDraftPin('')
                toast('PINs did not match. Start over.', 'error')
              }
            }}
          />
        ) : (
          <PinPad
            title="Enter your PIN"
            subtitle="Enter the PIN you created"
            error={error}
            onComplete={(pin) => {
              if (verifyPin(pin)) {
                signIn()
                toast('Welcome back!', 'success')
                navigate(routes.main)
              } else {
                setError(true)
                setAttempts((a) => a + 1)
                setTimeout(() => setError(false), 500)
                if (attempts >= 2) toast('Hint: use PIN 1234', 'info')
              }
            }}
          />
        )}
      </ScreenBody>
    </ScreenShell>
  )
}
