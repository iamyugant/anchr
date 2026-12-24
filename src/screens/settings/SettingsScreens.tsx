import { createPasskey, passkeyAvailable } from '@/lib/passkey'
import { requestLink } from '@/lib/link'
import { QrImage } from '@/components/app/QrImage'
import { usePageActive } from '@/components/app/motion'
import { useBackState } from '@/lib/back'
import { share } from '@/lib/share'
import { useWakeLock } from '@/lib/wakeLock'
import { useState, type FormEvent, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { BellOff, Check, Globe, HelpCircle, Info, KeyRound, LogOut, RotateCcw, Share, Monitor, Pencil, Phone, QrCode, Receipt, Shield, User } from 'lucide-react'

import { AnchorLogo } from '@/components/fintech/icons/AnchorLogo'
import { Avatar, Button, Field, Group, Row, Screen, Sheet, Segmented, Toggle } from '@/components/app/ui'
import { formatUSPhoneDisplay, formatUSPhoneInput, isValidUSPhone, US_PHONE_PREFIX } from '@/lib/phone'
import { routes } from '@/lib/routes'
import { formatBalance, usePrototype } from '@/prototype/PrototypeProvider'
import { useToast } from '@/prototype/ToastProvider'

const themes = ['System', 'Light', 'Dark'] as const
const holdSizes = ['Off', '$250', '$500', '$1,000'] as const
const waits = [['30 sec', 30], ['1 min', 60], ['5 min', 300]] as const

function Preferences() {
  const { theme, anchorOver, anchorSeconds, passkey, name, setPreference } = usePrototype()
  const { toast } = useToast()
  const [unlockable, setUnlockable] = useState(false)

  useEffect(() => {
    void passkeyAvailable().then(setUnlockable)
  }, [])

  const toggleUnlock = async () => {
    if (passkey) return setPreference('passkey', null)
    try {
      setPreference('passkey', await createPasskey(name))
      toast('Device unlock is on', 'success')
    } catch {
      toast('Device unlock was not set up', 'error')
    }
  }

  const reset = () => {
    if (!window.confirm('Reset the demo? This clears everything you added.')) return
    localStorage.removeItem('anchr-prototype')
    sessionStorage.clear()
    window.location.assign(import.meta.env.BASE_URL)
  }

  return (
    <>
      <Group title="Appearance">
        <div className="p-3">
          <Segmented label="Appearance" options={themes} value={themes.find((t) => t.toLowerCase() === theme) ?? 'System'} onChange={(t) => setPreference('theme', t.toLowerCase() as typeof theme)} />
        </div>
      </Group>
      <Group title="Anchor hold">
        <div className="space-y-2 p-3">
          <p className="px-1 text-[13px] text-ink-2">Large sends wait before they leave, so you can cancel a mistake or a scam.</p>
          <Segmented label="Hold sends of at least" options={holdSizes} value={holdSizes.find((h) => Number(h.replace(/\D/g, '')) === anchorOver) ?? 'Off'} onChange={(h) => setPreference('anchorOver', h === 'Off' ? null : Number(h.replace(/\D/g, '')))} />
          {anchorOver !== null && <Segmented label="How long to wait" options={waits.map(([label]) => label)} value={waits.find(([, s]) => s === anchorSeconds)?.[0] ?? '1 min'} onChange={(label) => setPreference('anchorSeconds', waits.find(([l]) => l === label)![1])} />}
        </div>
      </Group>
      {unlockable && (
        <Group title="Sign in">
          <label className="cursor-pointer flex items-center justify-between gap-3 px-4 py-3">
            <span className="text-[15px] font-medium">Unlock with Face ID or fingerprint</span>
            <Toggle label="Unlock with Face ID or fingerprint" checked={!!passkey} onChange={() => void toggleUnlock()} />
          </label>
        </Group>
      )}
      <Button tone="danger" className="mt-5" onClick={reset}><RotateCcw className="size-4" /> Reset demo data</Button>
    </>
  )
}

export function SettingsScreen() {
  const navigate = useNavigate()
  const rows = [
    ['Account', User, routes.account],
    ['My QR code', QrCode, routes.qr],
    ['Security', Shield, routes.secure],
    ['Language', Globe, routes.language],
    ['Help', HelpCircle, routes.help],
    ['About', Info, routes.about],
  ] as const
  return (
    <Screen back title="Settings">
      <Group className="mt-0">
        {rows.map(([label, Icon, path]) => (
          <Row key={label} label={label} icon={<Icon className="size-[18px]" />} onClick={() => navigate(path)} />
        ))}
      </Group>
      <Preferences />
    </Screen>
  )
}

export function AccountScreen() {
  const navigate = useNavigate()
  const { signOut, phone, name, setName, setPhone } = usePrototype()
  const { toast } = useToast()
  const [editing, setEditing, closeEditing] = useBackState<'name' | 'phone'>('edit')
  const [draft, setDraft] = useState('')
  const valid = editing === 'phone' ? isValidUSPhone(draft) : !!draft.trim()

  const save = (e: FormEvent) => {
    e.preventDefault()
    if (!valid) return
    if (editing === 'phone') setPhone(draft)
    else setName(draft.trim())
    closeEditing()
    toast('Saved', 'success')
  }

  return (
    <Screen back title="Account">
      <div className="flex flex-col items-center py-6 text-center">
        <Avatar name={name} className="size-24 bg-brand text-[30px] text-white" />
        <p className="mt-4 max-w-full break-words text-[24px] font-semibold tracking-tight">{name}</p>
        <p className="text-[14px] text-ink-2">{phone ? formatUSPhoneDisplay(phone) : 'No phone number'}</p>
      </div>
      <Group className="mt-0">
        <Row label="Edit name" icon={<Pencil className="size-[18px]" />} onClick={() => { setDraft(name); setEditing('name') }} />
        <Row label="Change phone" icon={<Phone className="size-[18px]" />} onClick={() => { setDraft(phone || US_PHONE_PREFIX); setEditing('phone') }} />
      </Group>
      <Button
        tone="danger"
        className="mt-5"
        onClick={() => {
          signOut()
          toast('Signed out')
          navigate(routes.signIn)
        }}
      >
        <LogOut className="size-4" /> Sign out
      </Button>
      <Sheet open={!!editing} onClose={closeEditing} title={editing === 'phone' ? 'Change phone' : 'Edit name'}>
        <form onSubmit={save} className="space-y-4">
          <Field
            label={editing === 'phone' ? 'Phone number' : 'Full name'}
            value={draft}
            maxLength={40}
            type={editing === 'phone' ? 'tel' : 'text'}
            autoComplete={editing === 'phone' ? 'tel' : 'name'}
            autoCapitalize={editing === 'phone' ? 'off' : 'words'}
            onChange={(e) => setDraft(editing === 'phone' ? formatUSPhoneInput(e.target.value) : e.target.value)}
          />
          <Button type="submit" disabled={!valid}>Save</Button>
        </form>
      </Sheet>
    </Screen>
  )
}

export function QRScreen() {
  const { name, phone } = usePrototype()
  const { toast } = useToast()
  const [amount, setAmount] = useState('')
  useWakeLock(usePageActive())
  // Without a phone number there is nothing to pay, so a made-up one stands in.
  const link = requestLink(phone || '+1 (555) 010-0000', Number(amount))

  const send = async () => {
    const result = await share({ title: 'anchr', text: 'Pay me on the anchr demo', url: link })
    if (result === 'copied') toast('Link copied', 'success')
    if (result === 'failed') toast('Could not share', 'error')
  }

  return (
    <Screen back title="My QR code" footer={<Button tone="quiet" onClick={send}><Share className="size-4" /> Share link</Button>}>
      <div className="pop flex flex-col items-center rounded-[32px] bg-surface px-6 py-8">
        <Avatar name={name} className="size-14" />
        <p className="mb-5 mt-3 max-w-full break-words text-center text-[18px] font-semibold">{name}</p>
        <QrImage value={link} label={Number(amount) > 0 ? `QR code requesting ${formatBalance(Number(amount))}` : 'My payment QR code'} />
        <p className="mt-5 text-center text-[13px] text-ink-2">Scan to open the demo with this filled in</p>
      </div>
      <div className="mt-4">
        <Field label="Amount to request (optional)" value={amount} onChange={(e) => setAmount(e.target.value.replace(/[^\d.]/g, '').match(/^\d{0,6}(\.\d{0,2})?/)?.[0] ?? '')} inputMode="decimal" placeholder="25" />
      </div>
    </Screen>
  )
}

export function SecureScreen() {
  const navigate = useNavigate()
  const rows = [
    ['Change PIN', KeyRound, routes.changePin],
    ['Silent mode', BellOff, routes.silentMode],
    ['Active sessions', Monitor, routes.sessions],
    ['Card monitoring', Receipt, routes.cardMonitoring],
    ['Driving licence', User, routes.drivingLicence],
  ] as const
  return (
    <Screen back title="Security">
      <Group className="mt-0">
        {rows.map(([label, Icon, path]) => (
          <Row key={label} label={label} icon={<Icon className="size-[18px]" />} onClick={() => navigate(path)} />
        ))}
      </Group>
    </Screen>
  )
}

const faqs = [
  { q: 'How do I pay a bill?', a: 'Tap Pay on Home, or pick someone under Pay again.' },
  { q: 'How do I freeze my card?', a: 'Open the Cards tab and turn on Freeze card.' },
  { q: 'Is my data secure?', a: 'This is a demo. What you type stays unencrypted in this browser, so do not use real details.' },
]

export function HelpScreen() {
  return (
    <Screen back title="Help">
      <Group className="mt-0">
        {faqs.map((faq) => (
          <details key={faq.q} className="group border-b border-canvas px-4 last:border-0">
            <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between text-[15px] font-medium">
              {faq.q}
              <span aria-hidden className="text-[22px] text-brand transition-transform duration-200 group-open:rotate-45">+</span>
            </summary>
            <p className="pop pb-4 text-[14px] leading-relaxed text-ink-2">{faq.a}</p>
          </details>
        ))}
      </Group>
    </Screen>
  )
}

export function LanguageScreen() {
  const [selected, setSelected] = useState('English')
  return (
    <Screen back title="Language">
      <Group className="mt-0">
        {['English', 'Español', 'Français'].map((lang) => (
          <Row key={lang} label={lang} chevron={false} value={lang === selected ? <Check aria-label="Selected" className="size-5 text-brand" /> : undefined} onClick={() => setSelected(lang)} />
        ))}
      </Group>
      <p className="mt-3 px-1 text-[13px] text-ink-2">Preview only. The demo text stays in English.</p>
    </Screen>
  )
}

export function AboutScreen() {
  return (
    <Screen back title="About">
      <div className="flex flex-col items-center rounded-[32px] bg-surface px-6 py-12 text-center">
        <AnchorLogo size="md" variant="brand" />
        <p className="mt-4 text-[22px] font-semibold">anchr</p>
        <p className="text-[14px] text-ink-2">Version 2.0</p>
        <p className="mt-6 text-[14px] leading-relaxed text-ink-2">A mobile banking prototype. No real money moves.</p>
      </div>
    </Screen>
  )
}

export function DrivingLicenceScreen() {
  return (
    <Screen back title="Driving licence">
      <Group className="mt-0">
        <Row label="Licence number" value="CA D1234567" />
        <Row label="Expires" value="09/2028" />
      </Group>
    </Screen>
  )
}
