import { useToast } from '@/prototype/ToastProvider'
import { readScanned } from '@/lib/link'
import { usePageActive } from '@/components/app/motion'
import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { Bell, ChevronRight, QrCode, Search } from 'lucide-react'

import { Button, EmptyState, Group, Row, Screen } from '@/components/app/ui'
import { filterSearchItems, getMenuSections, getSearchItems } from '@/lib/appNavigation'
import { routes } from '@/lib/routes'
import { formatBalance, usePrototype } from '@/prototype/PrototypeProvider'

export function SearchScreen() {
  const [query, setQuery] = useState('')
  const navigate = useNavigate()
  const found = filterSearchItems(query, getSearchItems())

  return (
    <Screen back title="Search">
      <label className="flex h-12 items-center gap-2 rounded-2xl bg-surface px-4">
        <Search className="size-4 text-ink-2" aria-hidden />
        <input type="search" enterKeyHint="search" autoFocus aria-label="Search services and payments" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search services and payments" className="min-w-0 flex-1 bg-transparent text-[16px] outline-none" />
      </label>
      {found.length ? (
        <Group>
          {found.map(({ label, path, icon: Icon }) => (
            <Row key={label} label={label} icon={<Icon className="size-[18px]" />} onClick={() => navigate(path)} />
          ))}
        </Group>
      ) : (
        <EmptyState icon={<Search className="size-6" />} title="No results" description={`Nothing matched "${query}".`} />
      )}
    </Screen>
  )
}

export function NotificationsScreen() {
  const navigate = useNavigate()
  const { transactions, pendingRequests, silentMode } = usePrototype()
  const items = [
    ...pendingRequests.map((p) => ({ id: `p${p.id}`, title: `${p.from} asked for ${formatBalance(p.amount)}`, detail: 'Waiting for you', path: routes.pending })),
    ...transactions.slice(0, 4).map((t) => ({
      id: t.id,
      title: t.type === 'deposit' ? `${formatBalance(t.amount)} received` : t.type === 'request' ? `You requested ${formatBalance(t.amount)}` : `${formatBalance(t.amount)} sent`,
      detail: `${t.counterparty}, ${t.date}`,
      path: routes.activity,
    })),
  ]

  return (
    <Screen back title="Notifications">
      {silentMode && <p className="mb-2 rounded-2xl bg-mint px-4 py-3 text-[13px] font-medium text-brand-night">Silent mode is on. New alerts are muted.</p>}
      {items.length ? (
        <Group className="mt-0">
          {items.map((n) => (
            <Row key={n.id} icon={<Bell className="size-[18px]" />} label={n.title} detail={n.detail} onClick={() => navigate(n.path)} chevron />
          ))}
        </Group>
      ) : (
        <EmptyState icon={<Bell className="size-6" />} title="No notifications yet" description="Payments and requests show up here." />
      )}
    </Screen>
  )
}

export function CategoriesScreen() {
  const navigate = useNavigate()
  return (
    <Screen tabbed title="Menu">
      {getMenuSections().map((section) => (
        <Group key={section.title} title={section.title}>
          <div className="grid grid-cols-4 gap-y-4 p-3">
            {section.items.map(({ label, path, icon: Icon }) => (
              <button key={label} type="button" onClick={() => navigate(path)} className="press flex flex-col items-center gap-2 text-center text-[12px] font-medium leading-tight">
                <span className="flex size-12 items-center justify-center rounded-2xl bg-canvas text-brand"><Icon className="size-[22px]" /></span>
                {label}
              </button>
            ))}
          </div>
        </Group>
      ))}
    </Screen>
  )
}

type Detector = { detect: (source: HTMLVideoElement) => Promise<{ rawValue: string }[]> }
const BarcodeDetectorClass = (window as unknown as { BarcodeDetector?: new (o: { formats: string[] }) => Detector }).BarcodeDetector

export function ScanScreen() {
  const navigate = useNavigate()
  const active = usePageActive()
  const { toast } = useToast()
  const video = useRef<HTMLVideoElement>(null)
  const [on, setOn] = useState(false)
  const supported = !!BarcodeDetectorClass && !!navigator.mediaDevices?.getUserMedia

  // The camera runs only after it is asked for, and stops when the screen is left.
  useEffect(() => {
    if (!on || !active || !BarcodeDetectorClass) return
    let stream: MediaStream | null = null
    let timer = 0
    let stopped = false
    let warned = false
    const detector = new BarcodeDetectorClass({ formats: ['qr_code'] })
    const look = async () => {
      if (stopped) return
      try {
        const [code] = video.current && video.current.readyState > 1 ? await detector.detect(video.current) : []
        if (code && !stopped) {
          const found = readScanned(code.rawValue)
          if (found) return navigate(routes.send, { replace: true, state: found.recipient ? { recipient: found.recipient, amount: found.amount } : null })
          if (!warned) toast('That is not an anchr code', 'error')
          warned = true
        }
      } catch {
        // A frame that cannot be read; try the next one.
      }
      timer = window.setTimeout(look, 250)
    }
    navigator.mediaDevices
      .getUserMedia({ video: { facingMode: 'environment' } })
      .then(async (next) => {
        if (stopped) return next.getTracks().forEach((t) => t.stop())
        stream = next
        video.current!.srcObject = next
        await video.current!.play()
        void look()
      })
      .catch(() => {
        setOn(false)
        toast('Could not open the camera', 'error')
      })
    return () => {
      stopped = true
      clearTimeout(timer)
      stream?.getTracks().forEach((t) => t.stop())
    }
  }, [on, active, navigate, toast])

  return (
    <Screen back title="Scan QR" footer={<Button tone="quiet" onClick={() => navigate(routes.pay)}>Enter details by hand <ChevronRight className="size-4" /></Button>}>
      <div className="on-dark relative flex h-full flex-col items-center justify-center overflow-hidden rounded-[32px] bg-brand-night px-8 text-white">
        {on && <video ref={video} muted playsInline aria-label="Camera" className="absolute inset-0 size-full object-cover" />}
        <div className="relative size-60">
          {['left-0 top-0 border-l-4 border-t-4 rounded-tl-3xl', 'right-0 top-0 border-r-4 border-t-4 rounded-tr-3xl', 'left-0 bottom-0 border-b-4 border-l-4 rounded-bl-3xl', 'right-0 bottom-0 border-b-4 border-r-4 rounded-br-3xl'].map((c) => (
            <span key={c} className={`absolute size-12 border-mint ${c}`} />
          ))}
          <span className="scanline absolute inset-x-3 top-1 h-0.5 rounded-full bg-mint shadow-[0_0_16px_4px_rgb(201_242_227/0.5)]" />
          {!on && <QrCode className="absolute inset-0 m-auto size-24 text-white/25" strokeWidth={1} />}
        </div>
        <div className="relative mt-10 text-center text-[15px] leading-relaxed text-white/70">
          {!supported ? (
            <p>This browser cannot scan. Use your phone's camera app on an anchr code.</p>
          ) : on ? (
            <p className="rounded-full bg-brand-night/70 px-4 py-2 text-white">Point at an anchr code</p>
          ) : (
            <button type="button" onClick={() => setOn(true)} className="press rounded-full bg-mint px-5 py-3 font-semibold text-brand-night">Use camera</button>
          )}
        </div>
      </div>
    </Screen>
  )
}
