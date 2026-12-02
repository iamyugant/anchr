type WalletActionVariant = 'pay' | 'send' | 'request' | 'pending'

type WalletActionIconProps = {
  variant: WalletActionVariant
  className?: string
}

export function WalletActionIcon({ variant, className }: WalletActionIconProps) {
  return (
    <svg
      className={className}
      width="34"
      height="28"
      viewBox="0 0 34 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <rect x="2" y="10" width="30" height="16" rx="4" className="stroke-ink-soft" strokeWidth="2" />
      <path d="M2 14h30" className="stroke-ink-soft" strokeWidth="2" />
      {variant === 'pay' && (
        <path d="M17 2v8M13 6l4-4 4 4" className="stroke-ink-soft" strokeWidth="2" strokeLinecap="round" />
      )}
      {variant === 'send' && (
        <path
          d="M8 6c4-4 10-4 14 0M20 2l4 4-4 4"
          className="stroke-ink-soft"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
      {variant === 'request' && (
        <>
          <circle cx="6" cy="6" r="4" className="fill-fir" />
          <path
            d="M24 4c-4 4-4 10 0 14M24 18l4-4-4-4"
            className="stroke-ink-soft"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      )}
      {variant === 'pending' && (
        <>
          <circle cx="17" cy="4" r="3" className="stroke-ink-soft" strokeWidth="2" />
          <path d="M17 4v2" className="stroke-ink-soft" strokeWidth="2" strokeLinecap="round" />
        </>
      )}
    </svg>
  )
}
