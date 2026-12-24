/**
 * A small spring, described the way Apple does: damping ratio (1 = no overshoot)
 * and response in seconds. It starts from the current value with the current velocity.
 */
export function spring({
  from,
  to,
  velocity = 0,
  damping = 1,
  response = 0.35,
  onUpdate,
  onRest,
}: {
  from: number
  to: number
  /** px per second */
  velocity?: number
  damping?: number
  response?: number
  onUpdate: (value: number, velocity: number) => void
  onRest?: () => void
}) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    onUpdate(to, 0)
    onRest?.()
    return () => {}
  }
  const stiffness = (2 * Math.PI / response) ** 2
  const friction = (4 * Math.PI * damping) / response
  let x = from
  let v = velocity
  let last = performance.now()
  let frame = 0

  const tick = (now: number) => {
    // Fixed small steps keep it stable after a slow frame.
    let left = Math.min(0.064, (now - last) / 1000)
    last = now
    while (left > 0) {
      const dt = Math.min(0.004, left)
      v += (-stiffness * (x - to) - friction * v) * dt
      x += v * dt
      left -= dt
    }
    if (Math.abs(x - to) < 0.5 && Math.abs(v) < 20) {
      onUpdate(to, 0)
      onRest?.()
      return
    }
    onUpdate(x, v)
    frame = requestAnimationFrame(tick)
  }
  frame = requestAnimationFrame(tick)
  return () => cancelAnimationFrame(frame)
}

/** Where a flick would come to rest (Apple's deceleration projection). */
export const project = (velocity: number, rate = 0.99) => ((velocity / 1000) * rate) / (1 - rate)

/** Progressive resistance past an edge. */
export const rubberband = (overshoot: number, size: number, constant = 0.55) =>
  (overshoot * size * constant) / (size + constant * Math.abs(overshoot))

/** Release velocity in px/s from the last 100ms of pointer samples. */
export function tracker() {
  let samples: { x: number; t: number }[] = []
  return {
    add(x: number) {
      const t = performance.now()
      samples = [...samples.filter((s) => t - s.t < 100), { x, t }]
    },
    velocity() {
      const first = samples[0]
      const last = samples[samples.length - 1]
      if (!first || !last || last.t === first.t || performance.now() - last.t > 100) return 0
      return ((last.x - first.x) / (last.t - first.t)) * 1000
    },
  }
}
