import { usePageActive } from '@/components/app/motion'
import { useBackState } from '@/lib/back'
import { share } from '@/lib/share'
import { useWakeLock } from '@/lib/wakeLock'
import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { BellOff, Check, Globe, HelpCircle, Info, KeyRound, LogOut, Share, Monitor, Pencil, Phone, QrCode, Receipt, Shield, User } from 'lucide-react'

import { AnchorLogo } from '@/components/fintech/icons/AnchorLogo'
import { Avatar, Button, Field, Group, Row, Screen, Sheet } from '@/components/app/ui'
import { formatUSPhoneDisplay, formatUSPhoneInput, isValidUSPhone, US_PHONE_PREFIX } from '@/lib/phone'
import { routes } from '@/lib/routes'
import { usePrototype } from '@/prototype/PrototypeProvider'
import { useToast } from '@/prototype/ToastProvider'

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
  const { name } = usePrototype()
  const { toast } = useToast()
  useWakeLock(usePageActive())

  const send = async () => {
    const result = await share({ title: 'anchr', text: 'Sample QR code from the anchr prototype', url: new URL(import.meta.env.BASE_URL, location.origin).href })
    if (result === 'copied') toast('Link copied', 'success')
    if (result === 'failed') toast('Could not share', 'error')
  }

  return (
    <Screen back title="My QR code" footer={<Button tone="quiet" onClick={send}><Share className="size-4" /> Share</Button>}>
      <div className="pop flex flex-col items-center rounded-[32px] bg-surface px-6 py-10">
        <Avatar name={name} className="size-14" />
        <p className="mt-3 max-w-full break-words text-center text-[18px] font-semibold">{name}</p>
        <QrCode aria-label="Sample QR code" className="mt-6 size-52" strokeWidth={1} />
        <p className="mt-6 text-[13px] text-ink-2">Sample code for this demo</p>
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
