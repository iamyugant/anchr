import { useEffect, useRef } from 'react'

import { formatBalance, usePrototype } from '@/prototype/PrototypeProvider'
import { useToast } from '@/prototype/ToastProvider'

/** Work that happens on its own: the colour theme, waiting sends and scheduled payments. */
export function Automations() {
  const { theme, releaseHolds, runScheduled, isAuthenticated } = usePrototype()
  const { toast } = useToast()
  const work = useRef(() => {})

  useEffect(() => {
    work.current = () => {
      if (!isAuthenticated) return
      const released = releaseHolds()
      if (released.length) toast(`${formatBalance(released[0].amount)} sent`, 'success')
      const paid = runScheduled()
      if (paid.length) toast(`Scheduled: ${paid[0].counterparty} paid`, 'success')
    }
  })

  useEffect(() => {
    work.current()
    const timer = setInterval(() => work.current(), 1000)
    return () => clearInterval(timer)
  }, [isAuthenticated])

  useEffect(() => {
    const dark = window.matchMedia('(prefers-color-scheme: dark)')
    const apply = () => {
      const resolved = theme === 'system' ? (dark.matches ? 'dark' : 'light') : theme
      document.documentElement.dataset.theme = resolved
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', resolved === 'dark' ? '#0b1412' : '#f4f3ee')
    }
    apply()
    dark.addEventListener('change', apply)
    return () => dark.removeEventListener('change', apply)
  }, [theme])

  return null
}
