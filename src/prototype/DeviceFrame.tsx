import { AnchorWordmark } from '@/components/fintech/icons/AnchorLogo'
import { DEVICE_QUERY } from '@/lib/device'
import { PHONE_HEIGHT, PHONE_WIDTH, usePhoneScale } from '@/prototype/usePhoneScale'

import { useEffect, useState, type ReactNode } from 'react'

type DeviceFrameProps = {
  children: ReactNode
}

const onDevice = () => window.matchMedia(DEVICE_QUERY).matches

export function DeviceFrame({ children }: DeviceFrameProps) {
  const [device, setDevice] = useState(onDevice)
  useEffect(() => {
    const query = window.matchMedia(DEVICE_QUERY)
    const sync = () => setDevice(query.matches)
    query.addEventListener('change', sync)
    return () => query.removeEventListener('change', sync)
  }, [])

  // The page behind the app takes its colour, and stops bouncing like a web page.
  useEffect(() => {
    document.documentElement.classList.toggle('on-device', device)
    return () => document.documentElement.classList.remove('on-device')
  }, [device])

  if (device) return <div className="app device relative mx-auto h-dvh w-full max-w-[560px] overflow-clip">{children}</div>
  return <Framed>{children}</Framed>
}

function Framed({ children }: DeviceFrameProps) {
  const { rootRef, headerRef, scale } = usePhoneScale()

  return (
    <div ref={rootRef} className="flex h-dvh items-center justify-center overflow-hidden bg-[radial-gradient(ellipse_at_top,_#1a1a2e_0%,_#0f0f14_50%,_#000_100%)] p-4 sm:p-8">
      <div className="flex w-full max-w-lg flex-col items-center gap-6">
        <div ref={headerRef} className="flex flex-col items-center gap-3 text-center">
          <AnchorWordmark />
          <h1 className="text-xl font-semibold text-white">Interactive Prototype</h1>
          <p className="text-xs text-white/40">Tap to explore</p>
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

            <div className="absolute inset-[12px] overflow-clip rounded-[46px] bg-black">
              <div className="pointer-events-none absolute left-1/2 top-[11px] z-50 h-[37px] w-[126px] -translate-x-1/2 rounded-full bg-black" />

              <div className="app relative h-full w-full overflow-clip">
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
