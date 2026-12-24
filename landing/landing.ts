import { rubberband, spring, tracker } from '../src/lib/spring'

const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches

// Reveal tiles that start below the fold, a few at a time.
if (!still && 'IntersectionObserver' in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries
        .filter((e) => e.isIntersecting)
        .forEach((entry, i) => {
          const tile = entry.target as HTMLElement
          observer.unobserve(tile)
          tile.style.transitionDelay = `${i * 60}ms`
          tile.classList.add('arrive')
          tile.classList.remove('wait')
        })
    },
    { rootMargin: '0px 0px -80px' },
  )
  document.querySelectorAll<HTMLElement>('.tile').forEach((tile) => {
    if (tile.getBoundingClientRect().top < window.innerHeight) return
    tile.classList.add('wait')
    observer.observe(tile)
  })
}

// Freeze switch.
const card = document.querySelector('[data-card]')
document.querySelector<HTMLInputElement>('[data-freeze]')?.addEventListener('change', (e) => {
  card?.toggleAttribute('data-frozen', (e.target as HTMLInputElement).checked)
})

// Slide to send, behaving as it does in the app.
const slider = document.querySelector<HTMLElement>('[data-slider]')
if (slider) {
  const knob = slider.querySelector('button')!
  const text = slider.querySelector<HTMLElement>('.slider-text')!
  const status = slider.parentElement!.querySelector('.demo-status')!
  const at = { x: 0, velocity: 0, stop: () => {} }
  let samples = tracker()
  let start: number | null = null
  let sent = false

  const max = () => slider.clientWidth - knob.offsetWidth - 8
  const place = (x: number, velocity = 0) => {
    at.x = x
    at.velocity = velocity
    knob.style.transform = `translateX(${x}px)`
    text.style.opacity = String(Math.min(1, Math.max(0, 1 - x / (max() * 0.6))))
  }
  const settle = (to: number) => {
    at.stop()
    at.stop = spring({ from: at.x, to, velocity: at.velocity, damping: 0.85, response: 0.3, onUpdate: place })
  }
  const send = () => {
    if (sent) return
    sent = true
    settle(max())
    status.textContent = 'Sent. No real money moved.'
    setTimeout(() => {
      sent = false
      status.textContent = ''
      settle(0)
    }, 2400)
  }
  const release = () => {
    if (start === null) return
    start = null
    at.velocity = samples.velocity()
    if (at.x > max() * 0.82) send()
    else settle(0)
  }

  knob.addEventListener('pointerdown', (e) => {
    if (sent) return
    at.stop()
    start = e.clientX - at.x
    samples = tracker()
    knob.setPointerCapture(e.pointerId)
  })
  knob.addEventListener('pointermove', (e) => {
    if (start === null) return
    samples.add(e.clientX)
    const x = e.clientX - start
    place(x < 0 ? rubberband(x, 120) : x > max() ? max() + rubberband(x - max(), 40) : x)
  })
  knob.addEventListener('pointerup', release)
  knob.addEventListener('pointercancel', release)
  // A click from the keyboard has no pointer behind it.
  knob.addEventListener('click', (e) => e.detail === 0 && send())
}
