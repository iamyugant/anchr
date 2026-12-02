import { useNavigate } from 'react-router-dom'

import { cn } from '@/lib/utils'
import { formatBalance, usePrototype } from '@/prototype/PrototypeProvider'
import { routes } from '@/lib/routes'

type BankCardProps = {
  className?: string
  style?: React.CSSProperties
  onClick?: () => void
  card?: { last4: string; holder: string; expires: string; balance: number }
}

export function BankCard({ className, style, onClick, card }: BankCardProps) {
  const { cards } = usePrototype()
  const data = card ?? cards[0]
  const Component = onClick ? 'button' : 'div'

  if (!data) return null

  return (
    <Component
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={cn(
        'relative h-[209px] w-[331px] overflow-hidden rounded-[18px] bg-gradient-to-br from-fir via-fir to-fjord-deep text-left shadow-[0_12px_40px_rgba(23,53,58,0.35)]',
        onClick && 'transition-transform active:scale-[0.99]',
        className,
      )}
      style={style}
    >
      <div
        className="absolute inset-0 opacity-40"
        style={{
          background: `
            repeating-linear-gradient(
              105deg,
              rgba(255,255,255,0) 0px,
              rgba(255,255,255,0) 18px,
              rgba(255,255,255,0.12) 18px,
              rgba(255,255,255,0.12) 36px
            )
          `,
        }}
      />
      <div className="absolute -right-8 -top-16 size-48 rounded-full bg-white/10" />
      <div className="absolute -bottom-10 -left-6 size-40 rounded-full bg-black/10" />

      <div className="relative z-10 h-full p-5">
        <div className="flex items-start justify-between">
          <p className="text-[24px] font-bold leading-8 text-paper">{formatBalance(data.balance)}</p>
          <p className="text-lg font-bold italic tracking-wider text-paper">VISA</p>
        </div>

        <div className="mt-8 flex gap-4 text-paper">
          <span className="text-[18px] font-medium">****</span>
          <span className="text-[18px] font-medium">****</span>
          <span className="text-[18px] font-medium">****</span>
          <span className="text-[14px] font-medium">{data.last4}</span>
        </div>

        <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between">
          <div>
            <p className="text-[12px] leading-4 text-paper/50">Card Holder</p>
            <p className="text-[14px] font-medium leading-[14px] text-paper">{data.holder}</p>
          </div>
          <div className="text-right">
            <p className="text-[12px] leading-4 text-paper/50">Expires</p>
            <p className="text-[14px] font-medium leading-[14px] text-paper">{data.expires}</p>
          </div>
        </div>
      </div>
    </Component>
  )
}

export function CardStack() {
  const navigate = useNavigate()
  const { cards } = usePrototype()
  const primary = cards[0]

  if (!primary) return null

  return (
    <div className="relative mx-auto h-[229px] w-[331px]">
      <BankCard card={primary} className="absolute left-[44px] top-0 origin-top scale-[0.728] opacity-40" />
      <BankCard card={primary} className="absolute left-5 top-[10px] origin-top scale-[0.88] opacity-70" />
      <BankCard card={primary} className="absolute left-0 top-5" onClick={() => navigate(routes.cards)} />
    </div>
  )
}
