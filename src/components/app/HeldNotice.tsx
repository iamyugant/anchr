import { useEffect, useState } from 'react'
import { Anchor, Check } from 'lucide-react'

import { Button } from '@/components/app/ui'
import { clock } from '@/lib/time'
import { formatBalance, type Hold } from '@/prototype/PrototypeProvider'

function useSecondsLeft(until: number) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 500)
    return () => clearInterval(timer)
  }, [])
  return Math.max(0, Math.ceil((until - now) / 1000))
}

/** The full screen shown right after a send is held. */
export function HeldNotice({ hold, name, waiting, onCancel }: { hold: Hold; name: string; waiting: boolean; onCancel: () => void }) {
  const left = useSecondsLeft(hold.releaseAt)
  return (
    <div className="flex h-full flex-col items-center justify-center text-center">
      <span className="pop flex size-24 items-center justify-center rounded-full bg-mint text-brand-night">{waiting ? <Anchor className="size-10" /> : <Check className="size-10" />}</span>
      <h1 className="mt-6 text-[26px] font-semibold tracking-tight">{waiting ? 'Holding it for a moment' : 'Sent'}</h1>
      <p className="mt-2 text-[40px] font-semibold tracking-tight">{formatBalance(hold.amount)}</p>
      <p className="text-[15px] text-ink-2">to {name}</p>
      {waiting && (
        <>
          <p className="mt-4 text-[14px] text-ink-2">Leaves in {clock(left)}. Not sure? Cancel it.</p>
          <Button tone="danger" className="mt-4" onClick={onCancel}>Cancel send</Button>
        </>
      )}
    </div>
  )
}

/** A waiting send, shown on Home. */
export function HeldBanner({ hold, name, onCancel }: { hold: Hold; name: string; onCancel: () => void }) {
  const left = useSecondsLeft(hold.releaseAt)
  return (
    <div className="pop mt-3 flex items-center gap-3 rounded-3xl bg-mint p-4 text-brand-night">
      <Anchor className="size-5 shrink-0" />
      <p className="min-w-0 flex-1 text-[14px] font-medium">
        {formatBalance(hold.amount)} to {name} leaves in {clock(left)}
      </p>
      <button type="button" onClick={onCancel} className="press hit hit-y rounded-full bg-brand-night px-4 py-2 text-[13px] font-semibold text-white">Cancel</button>
    </div>
  )
}
