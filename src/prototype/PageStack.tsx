import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useLocation, useNavigate, useNavigationType, type Location } from 'react-router-dom'

import { PageActive } from '@/components/app/motion'
import { markInAppBack, wentBackInApp } from '@/lib/back'
import { isIOSBrowser } from '@/lib/platform'
import { routes } from '@/lib/routes'
import { project, rubberband, spring, tracker } from '@/lib/spring'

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

type Stack = {
  current: Location
  previous: Location | null
  anim: Anim
  /** Pages visited, so the one underneath can be shown during a swipe back. */
  trail: Location[]
  swiping: boolean
  /** The gesture already animated this navigation. */
  swiped: boolean
}

function follow(trail: Location[], to: Location, type: string) {
  if (type === 'POP') {
    const i = trail.findIndex((l) => l.key === to.key)
    return i >= 0 ? trail.slice(0, i + 1) : [to]
  }
  return type === 'REPLACE' ? [...trail.slice(0, -1), to] : [...trail, to].slice(-20)
}

/** Keeps the outgoing page mounted while the next one moves in, so both animate. */
export function PageStack({ render }: { render: (location: Location) => ReactNode }) {
  const location = useLocation()
  const navigate = useNavigate()
  const type = useNavigationType()
  const [stack, setStack] = useState<Stack>({ current: location, previous: null, anim: 'none', trail: [location], swiping: false, swiped: false })

  if (location !== stack.current) {
    const moved = location.pathname !== stack.current.pathname
    const trail = follow(stack.trail, location, type)
    setStack(
      !moved
        ? { ...stack, current: location, trail }
        : stack.swiped
          ? { current: location, previous: null, anim: 'none', trail, swiping: false, swiped: false }
          : { current: location, previous: stack.current, // Safari has already animated its own swipe back; do not play it twice.
            anim: isIOSBrowser && type === 'POP' && !wentBackInApp() ? 'none' : animation(stack.current.pathname, location.pathname, type), trail, swiping: false, swiped: false },
    )
  }

  useEffect(() => {
    if (!stack.previous) return
    const t = setTimeout(() => setStack((s) => ({ ...s, previous: null })), 440)
    return () => clearTimeout(t)
  }, [stack.previous])

  const behind = stack.trail[stack.trail.length - 2]
  const canSwipe = !isIOSBrowser && !!behind && depth(stack.current.pathname) >= 1 && behind.pathname !== stack.current.pathname

  // ---- Swipe back ----
  const box = useRef<HTMLDivElement>(null)
  const move = useRef({ x: 0, velocity: 0, stop: () => {} })
  const drag = useRef<{ start: number; from: number; ratio: number; track: ReturnType<typeof tracker> } | null>(null)

  const place = (x: number, velocity = 0) => {
    move.current.x = x
    move.current.velocity = velocity
    const width = box.current?.offsetWidth ?? 1
    const progress = Math.min(1, Math.max(0, x / width))
    // The page underneath comes first in the DOM, the one being dragged second.
    const pages = box.current?.querySelectorAll<HTMLElement>(':scope > .page')
    if (!pages || pages.length < 2) return
    pages[1].style.transform = `translateX(${x}px)`
    pages[0].style.transform = `translateX(${-24 * (1 - progress)}%)`
    pages[0].style.opacity = String(0.6 + 0.4 * progress)
  }
  const clear = () => {
    for (const el of box.current?.querySelectorAll<HTMLElement>(':scope > .page') ?? []) {
      el.style.transform = ''
      el.style.opacity = ''
    }
    move.current.x = 0
  }

  // The page underneath mounts a render after the drag starts; put it in place then.
  useEffect(() => {
    if (stack.swiping) place(move.current.x, move.current.velocity)
  })
  // Once a swipe has navigated, drop the inline positions.
  useEffect(() => {
    if (!stack.swiping) clear()
  }, [stack.current.key, stack.swiping])

  const release = () => {
    const d = drag.current
    drag.current = null
    if (!d) return
    const width = box.current?.offsetWidth ?? 1
    const velocity = d.track.velocity() * d.ratio
    const back = move.current.x + project(velocity) > width / 2
    move.current.stop = spring({
      from: move.current.x,
      to: back ? width : 0,
      velocity,
      response: 0.34,
      onUpdate: place,
      onRest: () => {
        if (back) {
          setStack((s) => ({ ...s, swiped: true }))
          markInAppBack()
          navigate(-1)
        } else setStack((s) => ({ ...s, swiping: false }))
      },
    })
  }

  const under = stack.swiping ? behind : stack.previous
  const layers = [under, stack.current].filter((l): l is Location => !!l)

  return (
    <div ref={box} className="absolute inset-0 overflow-clip">
      {layers.map((l) => {
        const leaving = l !== stack.current
        const anim = stack.anim === 'none' ? undefined : leaving ? (stack.anim === 'fade' ? 'fade-out' : `${stack.anim}-out`) : `${stack.anim}-in`
        return (
          <div key={l.pathname} data-path={l.pathname} className={stack.swiping && !leaving ? 'page page-lifted' : 'page'} data-anim={anim} inert={leaving}>
            <PageActive.Provider value={!leaving}>{render(l)}</PageActive.Provider>
          </div>
        )
      })}
      {(canSwipe || stack.swiping) && (
        <div
          aria-hidden
          data-edge
          className="absolute bottom-0 left-0 top-28 z-10 w-4 touch-none"
          onPointerDown={(e) => {
            if (drag.current || !box.current) return
            move.current.stop()
            e.currentTarget.setPointerCapture(e.pointerId)
            const ratio = box.current.offsetWidth / box.current.getBoundingClientRect().width
            drag.current = { start: e.clientX, from: move.current.x, ratio, track: tracker() }
            drag.current.track.add(e.clientX)
          }}
          onPointerMove={(e) => {
            const d = drag.current
            if (!d) return
            d.track.add(e.clientX)
            const x = d.from + (e.clientX - d.start) * d.ratio
            // Ten pixels of slack, so a tap on the edge does nothing.
            if (!stack.swiping) {
              if (x < 10) return
              setStack((s) => ({ ...s, swiping: true, anim: 'none', previous: null }))
            }
            place(x < 0 ? rubberband(x, 200) : x)
          }}
          onPointerUp={release}
          onPointerCancel={release}
        />
      )}
    </div>
  )
}
