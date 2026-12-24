import { Snowflake } from 'lucide-react'

import { AnchorLogo } from '@/components/fintech/icons/AnchorLogo'
import { Balance } from '@/components/app/ui'
import { cn } from '@/lib/utils'
import { usePrototype } from '@/prototype/PrototypeProvider'

type Card = ReturnType<typeof usePrototype>['cards'][number]

/** The card face, with a frost layer when frozen and a back that shows the demo number. */
export function BankCard({ card, flipped = false }: { card: Card; flipped?: boolean }) {
  const skin = 'face on-dark h-full w-full overflow-hidden rounded-3xl p-5 text-white'
  return (
    <div className="flip aspect-[1.586] w-full" data-flipped={flipped}>
      <div className="flip-inner h-full">
        <div className={cn(skin, 'relative flex flex-col justify-between bg-[linear-gradient(135deg,var(--brand-night),var(--brand))]')} aria-hidden={flipped}>
          <span aria-hidden className="absolute -right-16 -top-24 size-64 rounded-full border-[28px] border-white/[0.07]" />
          <div className="relative flex items-start justify-between">
            <AnchorLogo size="sm" variant="light" />
            <span className="text-[18px] font-bold italic tracking-wider">VISA</span>
          </div>
          <Balance value={card.balance} className="relative self-start text-[30px] font-semibold tracking-tight" />
          <div className="relative flex items-end justify-between text-[13px] font-medium">
            <span className="min-w-0 truncate pr-3">{card.holder}</span>
            <span className="shrink-0">•••• {card.last4}</span>
          </div>
          <div aria-hidden={!card.frozen} className={cn('absolute inset-0 flex items-center justify-center gap-2 rounded-3xl bg-[#dbeeff]/80 text-[15px] font-semibold text-[#12365c] backdrop-blur-[3px] transition-[opacity,transform] duration-300 ease-[var(--ease-out)]', card.frozen ? 'scale-100 opacity-100' : 'pointer-events-none scale-105 opacity-0')}>
            <span className="flex items-center gap-2 rounded-full bg-white px-4 py-2 shadow-sm"><Snowflake className="size-5" /> Frozen</span>
          </div>
        </div>
        <div className={cn(skin, 'face-back flex flex-col justify-between bg-brand-night')} aria-hidden={!flipped}>
          <p className="text-[12px] text-white/60">Demo card, not a real number</p>
          <p className="text-[21px] font-semibold tracking-[0.08em]">4000 1234 5678 {card.last4}</p>
          <div className="flex justify-between text-[13px] font-medium">
            <span>Expires {card.expires}</span>
            <span>CVV {card.last4.slice(-3)}</span>
          </div>
        </div>
      </div>
    </div>
  )
}
