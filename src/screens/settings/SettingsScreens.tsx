import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Globe, HelpCircle, Info, LogOut, Monitor, QrCode, Shield, Smartphone, User } from 'lucide-react'

import { AnchorLogo } from '@/components/fintech/icons/AnchorLogo'
import { NavHeader } from '@/components/fintech/layout/NavHeader'
import { ScreenShell } from '@/components/fintech/layout/ScreenShell'
import { ListRow } from '@/components/fintech/ui/Primitives'
import { routes } from '@/lib/routes'
import { usePrototype } from '@/prototype/PrototypeProvider'
import { useToast } from '@/prototype/ToastProvider'

export function SettingsScreen() {
  const navigate = useNavigate()

  return (
    <ScreenShell header={<NavHeader title="Settings" />}>
      <ListRow label="Account" icon={<User className="size-5" />} onClick={() => navigate(routes.account)} />
      <ListRow label="My QR code" icon={<QrCode className="size-5" />} onClick={() => navigate(routes.qr)} />
      <ListRow label="Security" icon={<Shield className="size-5" />} onClick={() => navigate(routes.secure)} />
      <ListRow label="Language" icon={<Globe className="size-5" />} onClick={() => navigate(routes.language)} />
      <ListRow label="Help" icon={<HelpCircle className="size-5" />} onClick={() => navigate(routes.help)} />
      <ListRow label="About" icon={<Info className="size-5" />} onClick={() => navigate(routes.about)} />
    </ScreenShell>
  )
}

export function AccountScreen() {
  const navigate = useNavigate()
  const { signOut, phone } = usePrototype()
  const { toast } = useToast()

  return (
    <ScreenShell header={<NavHeader title="Account" />}>
      <div className="flex flex-col items-center px-8 py-10">
        <div className="flex size-24 items-center justify-center rounded-full bg-[#0F766E] text-[32px] font-bold text-white">
          JT
        </div>
        <h2 className="mt-4 text-[22px] font-bold">Jamshid Tashpulatov</h2>
        <p className="text-[#78716C]">{phone || '+1 (555) 123-4567'}</p>
      </div>
      <ListRow label="Edit profile" onClick={() => toast('Profile editor coming soon', 'info')} />
      <ListRow label="Change phone" onClick={() => toast('Phone change coming soon', 'info')} />
      <ListRow
        label="Sign out"
        destructive
        icon={<LogOut className="size-5" />}
        onClick={() => {
          signOut()
          toast('Signed out', 'info')
          navigate(routes.signIn)
        }}
      />
    </ScreenShell>
  )
}

export function QRScreen() {
  return (
    <ScreenShell header={<NavHeader title="My QR code" />}>
      <div className="flex flex-col items-center px-8 py-12">
        <div className="flex size-52 items-center justify-center rounded-3xl border-2 border-[#0F766E] bg-white shadow-sm">
          <QrCode className="size-36 text-[#1C1917]" strokeWidth={1} />
        </div>
        <p className="mt-6 text-center text-[15px] text-[#78716C]">Scan to pay Jamshid Tashpulatov</p>
      </div>
    </ScreenShell>
  )
}

export function SecureScreen() {
  const navigate = useNavigate()
  return (
    <ScreenShell header={<NavHeader title="Security" />}>
      <ListRow label="Change PIN" icon={<Shield className="size-5" />} onClick={() => navigate(routes.changePin)} />
      <ListRow label="Silent mode" icon={<Smartphone className="size-5" />} onClick={() => navigate(routes.silentMode)} />
      <ListRow label="Active sessions" icon={<Monitor className="size-5" />} onClick={() => navigate(routes.sessions)} />
      <ListRow label="Card monitoring" icon={<Shield className="size-5" />} onClick={() => navigate(routes.cardMonitoring)} />
      <ListRow label="Driving licence" onClick={() => navigate(routes.drivingLicence)} />
    </ScreenShell>
  )
}

export function HelpScreen() {
  const faqs = [
    { q: 'How do I pay a bill?', a: 'Tap Pay on home, or select a saved payment to pre-fill the recipient.' },
    { q: 'How do I add a card?', a: 'Go to Categories → Cards → tap + to add a new card.' },
    { q: 'Is my data secure?', a: 'Yes — PIN protection, session monitoring, and encrypted transactions.' },
  ]
  return (
    <ScreenShell header={<NavHeader title="Help" />}>
      {faqs.map((faq) => (
        <div key={faq.q} className="border-b border-[#F5F5F4] px-5 py-4">
          <p className="font-medium">{faq.q}</p>
          <p className="mt-1 text-[14px] leading-relaxed text-[#78716C]">{faq.a}</p>
        </div>
      ))}
    </ScreenShell>
  )
}

export function LanguageScreen() {
  const { toast } = useToast()
  const [selected, setSelected] = useState('English')
  const langs = ['English', 'Español', 'Français']

  return (
    <ScreenShell header={<NavHeader title="Language" />}>
      {langs.map((lang) => (
        <ListRow
          key={lang}
          label={lang}
          value={lang === selected ? '✓' : undefined}
          onClick={() => {
            setSelected(lang)
            toast(`Language set to ${lang}`, 'success')
          }}
        />
      ))}
    </ScreenShell>
  )
}

export function AboutScreen() {
  return (
    <ScreenShell header={<NavHeader title="About" />}>
      <div className="flex flex-col items-center px-8 py-16">
        <AnchorLogo size="md" variant="brand" />
        <h2 className="mt-4 text-[20px] font-bold">anchr</h2>
        <p className="text-[#78716C]">Version 1.0</p>
        <p className="mt-8 text-center text-[14px] leading-relaxed text-[#78716C]">
          Your mobile banking prototype — pay, send, and manage money in one place.
        </p>
      </div>
    </ScreenShell>
  )
}

export function DrivingLicenceScreen() {
  return (
    <ScreenShell header={<NavHeader title="Driving licence" />}>
      <div className="mx-4 mt-6 rounded-2xl bg-[#F5F5F4] p-6">
        <p className="text-[12px] font-semibold uppercase tracking-wide text-[#78716C]">Licence number</p>
        <p className="mt-1 text-[18px] font-bold">CA D1234567</p>
        <p className="mt-4 text-[12px] font-semibold uppercase tracking-wide text-[#78716C]">Expires</p>
        <p className="mt-1 font-medium">09/2028</p>
      </div>
    </ScreenShell>
  )
}
