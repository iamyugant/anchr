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
  const ask = slider.parentElement!.querySelector<HTMLElement>('[data-ask]')!
  let moved = false
  let origin = 0
  const asking = (on: boolean) => {
    ask.hidden = !on
    slider.hidden = on
  }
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
    moved = false
    origin = e.clientX
    samples = tracker()
    knob.setPointerCapture(e.pointerId)
  })
  knob.addEventListener('pointermove', (e) => {
    if (start === null) return
    samples.add(e.clientX)
    if (Math.abs(e.clientX - origin) > 8) moved = true
    const x = e.clientX - start
    place(x < 0 ? rubberband(x, 120) : x > max() ? max() + rubberband(x - max(), 40) : x)
  })
  knob.addEventListener('pointerup', release)
  knob.addEventListener('pointercancel', release)
  // As in the app: a tap or a screen reader asks first, the keyboard confirms directly.
  knob.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return
    e.preventDefault()
    send()
  })
  knob.addEventListener('click', (e) => {
    if (sent || (moved && e.detail !== 0)) return
    asking(true)
    ask.querySelector('button')!.focus({ preventScroll: true })
  })
  ask.querySelector('[data-ask-no]')!.addEventListener('click', () => {
    asking(false)
    knob.focus({ preventScroll: true })
  })
  ask.querySelector('[data-ask-yes]')!.addEventListener('click', () => {
    asking(false)
    send()
    knob.focus({ preventScroll: true })
  })
}

// Anchor hold, with the wait cut to ten seconds.
const hold = document.querySelector('[data-hold]')
if (hold) {
  const send = hold.querySelector<HTMLButtonElement>('[data-hold-send]')!
  const wait = hold.querySelector<HTMLElement>('[data-hold-wait]')!
  const bar = hold.querySelector<HTMLElement>('[data-hold-bar]')!
  const left = hold.querySelector<HTMLElement>('[data-hold-left]')!
  const status = document.querySelector('[data-hold-status]')!
  let timer = 0
  let draining: Animation | undefined

  const finish = (message: string) => {
    clearInterval(timer)
    draining?.cancel()
    wait.hidden = true
    send.hidden = false
    send.focus({ preventScroll: true })
    status.textContent = message
  }
  send.addEventListener('click', () => {
    const until = Date.now() + 10_000
    const tick = () => {
      const seconds = Math.ceil((until - Date.now()) / 1000)
      if (seconds <= 0) return finish('Sent. No real money moved.')
      left.textContent = `Leaves in ${seconds} seconds`
    }
    send.hidden = true
    wait.hidden = false
    status.textContent = ''
    if (!still) draining = bar.animate([{ transform: 'scaleX(1)' }, { transform: 'scaleX(0)' }], { duration: 10_000, fill: 'forwards' })
    tick()
    timer = window.setInterval(tick, 250)
    wait.querySelector('button')!.focus({ preventScroll: true })
  })
  wait.querySelector('button')!.addEventListener('click', () => finish('Cancelled. The money stayed put.'))
}

// Can I afford it, with the same rules as the app.
const range = document.querySelector<HTMLInputElement>('[data-range]')
range?.addEventListener('input', () => {
  const [balance, due] = [2400, 1039.99]
  const safe = balance - due
  const price = Number(range.value)
  const after = safe - price
  const [word, why, tone] =
    price > balance
      ? ['Not yet', 'It is more than your balance.', 'neg']
      : after < 0
        ? ['Risky', 'It eats into payments due this month.', 'neg']
        : after < safe * 0.2
          ? ['Tight', 'It leaves little for the rest of the month.', 'warn']
          : ['Yes', 'Your scheduled payments stay covered.', 'ok']
  document.querySelector('[data-price]')!.textContent = `$${price.toLocaleString('en-US')}`
  const verdict = document.querySelector('[data-verdict]')!
  // Only speak when the answer changes, so a screen reader is not flooded.
  if (verdict.textContent === word) return
  verdict.textContent = word
  document.querySelector('[data-why]')!.textContent = why
  verdict.parentElement!.dataset.tone = tone
})

// Dark mode preview.
document.querySelector<HTMLInputElement>('[data-dark]')?.addEventListener('change', (e) => {
  document.querySelector('[data-swap]')?.toggleAttribute('data-on', (e.target as HTMLInputElement).checked)
})
