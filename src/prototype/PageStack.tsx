import { useEffect, useState, type ReactNode } from 'react'
import { useLocation, useNavigationType, type Location } from 'react-router-dom'

import { PageActive } from '@/components/app/motion'
import { routes } from '@/lib/routes'

const tabs: string[] = [routes.main, routes.activity, routes.cards, routes.categories]

function depth(path: string) {
  if (path === routes.splash) return -3
  if (path === routes.walkthrough) return -2
  if (path === routes.signIn) return -1
  if (tabs.includes(path)) return 0
  if ([routes.changePin, routes.silentMode, routes.sessions, routes.drivingLicence].includes(path as never)) return 3
  if (path === routes.paidServices) return 4
  if ([routes.account, routes.qr, routes.secure, routes.help, routes.language, routes.about].includes(path as never)) return 2
  return path.split('/').length > 2 ? 2 : 1
}

type Anim = 'none' | 'push' | 'pop' | 'fade'

function animation(from: string, to: string, type: string): Anim {
  if ((tabs.includes(from) && tabs.includes(to)) || from === routes.passcode) return 'fade'
  const change = depth(to) - depth(from)
  if (change < 0 || (change === 0 && type === 'POP')) return 'pop'
  return 'push'
}

/** Keeps the outgoing page mounted while the next one moves in, so both animate. */
export function PageStack({ render }: { render: (location: Location) => ReactNode }) {
  const location = useLocation()
  const type = useNavigationType()
  const [stack, setStack] = useState<{ current: Location; previous: Location | null; anim: Anim }>({ current: location, previous: null, anim: 'none' })

  if (location !== stack.current) {
    const moved = location.pathname !== stack.current.pathname
    setStack(
      moved
        ? { current: location, previous: stack.current, anim: animation(stack.current.pathname, location.pathname, type) }
        : { ...stack, current: location },
    )
  }

  useEffect(() => {
    if (!stack.previous) return
    const t = setTimeout(() => setStack((s) => ({ ...s, previous: null })), 440)
    return () => clearTimeout(t)
  }, [stack.previous])

  const layers = [stack.previous, stack.current].filter((l): l is Location => !!l)

  return (
    <div className="absolute inset-0 overflow-clip">
      {layers.map((layer) => {
        const leaving = layer !== stack.current
        const anim = stack.anim === 'none' ? undefined : leaving ? (stack.anim === 'fade' ? 'fade-out' : `${stack.anim}-out`) : `${stack.anim}-in`
        return (
          <div key={layer.pathname} className="page" data-anim={anim} inert={leaving}>
            <PageActive.Provider value={!leaving}>{render(layer)}</PageActive.Provider>
          </div>
        )
      })}
    </div>
  )
}
