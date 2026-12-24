import { createContext, useContext, useEffect, useRef, useState } from 'react'

/** False while a page is animating out, so its timers and effects stay quiet. */
export const PageActive = createContext(true)
export const usePageActive = () => useContext(PageActive)

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Eases a number towards its new value. Starts at the value, so nothing counts up on first paint. */
export function useCountUp(value: number, duration = 600) {
  const [shown, setShown] = useState(value)
  const from = useRef(value)

  useEffect(() => {
    const start = from.current
    if (start === value) return
    let frame = 0
    const t0 = performance.now()
    const tick = (now: number) => {
      const p = reduced() ? 1 : Math.min(1, (now - t0) / duration)
      const next = start + (value - start) * (1 - Math.pow(1 - p, 4))
      from.current = next
      setShown(next)
      if (p < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [value, duration])

  return shown
}

/** True one frame after mount, for transitions that grow from zero. */
export function useMounted() {
  const [mounted, setMounted] = useState(false)
  useEffect(() => {
    const frame = requestAnimationFrame(() => requestAnimationFrame(() => setMounted(true)))
    return () => cancelAnimationFrame(frame)
  }, [])
  return mounted
}
