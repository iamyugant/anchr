import { useLayoutEffect, useRef, useState } from 'react'

export const PHONE_WIDTH = 430
export const PHONE_HEIGHT = 932

/**
 * Scale (≤ 1) that fits the phone below the header inside the viewport,
 * accounting for both height and width. Recomputed on resize.
 */
export function usePhoneScale() {
  const rootRef = useRef<HTMLDivElement>(null)
  const headerRef = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(1)

  useLayoutEffect(() => {
    const root = rootRef.current
    const header = headerRef.current
    if (!root || !header) return

    const update = () => {
      const style = getComputedStyle(root)
      const padX = parseFloat(style.paddingLeft) + parseFloat(style.paddingRight)
      const padY = parseFloat(style.paddingTop) + parseFloat(style.paddingBottom)
      const gap = parseFloat(getComputedStyle(header.parentElement as HTMLElement).rowGap) || 0

      const availableHeight = window.innerHeight - padY - header.offsetHeight - gap
      const availableWidth = window.innerWidth - padX
      const next = Math.min(1, availableHeight / PHONE_HEIGHT, availableWidth / PHONE_WIDTH)
      setScale(Math.max(next, 0.1))
    }

    update()
    const observer = new ResizeObserver(update)
    observer.observe(header)
    window.addEventListener('resize', update)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', update)
    }
  }, [])

  return { rootRef, headerRef, scale }
}
