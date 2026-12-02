import { AnchorWordmark } from '@/components/fintech/icons/AnchorLogo'
import { PHONE_HEIGHT, PHONE_WIDTH, usePhoneScale } from '@/prototype/usePhoneScale'

import type { ReactNode } from 'react'

type DeviceFrameProps = {
  children: ReactNode
}

export function DeviceFrame({ children }: DeviceFrameProps) {
  const { rootRef, headerRef, scale } = usePhoneScale()

  return (
    <div ref={rootRef} className="flex h-dvh items-center justify-center overflow-hidden bg-[radial-gradient(ellipse_at_top,_rgb(var(--c-fir))_0%,_rgb(var(--c-ink))_55%,_#050b0c_100%)] p-4 sm:p-8">
      <div className="flex w-full max-w-lg flex-col items-center gap-6">
        <div ref={headerRef} className="flex flex-col items-center gap-3 text-center">
          <AnchorWordmark />
          <h1 className="text-xl font-semibold text-paper">Interactive Prototype</h1>
          <p className="text-xs text-paper/40">iPhone 17 Pro Max · Tap to explore</p>
        </div>

        <div
          className="shrink-0"
          style={{ width: PHONE_WIDTH * scale, height: PHONE_HEIGHT * scale }}
        >
        <div
          className="device-shell relative"
          style={{ transform: `scale(${scale})`, transformOrigin: 'top left' }}
        >
          <div className="absolute inset-0 rounded-[58px] bg-gradient-to-b from-[#3a3a3c] via-[#1c1c1e] to-[#2c2c2e] p-[3px] shadow-[0_50px_100px_-20px_rgba(0,0,0,0.8),0_0_0_1px_rgba(255,255,255,0.1)_inset]">
            <div className="absolute inset-[3px] rounded-[55px] bg-gradient-to-b from-[#1c1c1e] to-[#000]" />

            <div className="absolute -left-[3px] top-[180px] h-[32px] w-[3px] rounded-l bg-[#3a3a3c]" />
            <div className="absolute -left-[3px] top-[230px] h-[62px] w-[3px] rounded-l bg-[#3a3a3c]" />
            <div className="absolute -left-[3px] top-[310px] h-[62px] w-[3px] rounded-l bg-[#3a3a3c]" />
            <div className="absolute -right-[3px] top-[260px] h-[86px] w-[3px] rounded-r bg-[#3a3a3c]" />

            <div className="absolute inset-[12px] overflow-hidden rounded-[46px] bg-black">
              <div className="pointer-events-none absolute left-1/2 top-[11px] z-50 h-[37px] w-[126px] -translate-x-1/2 rounded-full bg-black" />

              <div className="relative h-full w-full overflow-hidden bg-paper">
                {children}
              </div>

              <div className="pointer-events-none absolute bottom-[8px] left-1/2 z-50 h-[5px] w-[134px] -translate-x-1/2 rounded-full bg-black/30" />
            </div>
          </div>
        </div>
        </div>
      </div>
    </div>
  )
}
