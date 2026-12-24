import { useLocation, useNavigate } from 'react-router-dom'

import { routes } from '@/lib/routes'

let ours = false
let popping = false
window.addEventListener('popstate', () => setTimeout(() => (popping = false), 0))

/** True just after the app itself went back, as opposed to the browser or a system gesture. */
export const wentBackInApp = () => ours

export function markInAppBack() {
  ours = true
  setTimeout(() => (ours = false), 600)
}

const position = () => (window.history.state?.idx as number | undefined) ?? 0

/** Go back through history; fall back to a parent page when there is nothing to go back to. */
export function useBack(fallback: string = routes.main) {
  const navigate = useNavigate()
  return (steps = 1) => {
    markInAppBack()
    if (position() >= steps) navigate(-steps)
    else navigate(fallback, { replace: true })
  }
}

/**
 * A sheet or a step that lives in history, so the phone's back button undoes it.
 * Returns the value, a setter that adds the history entry, and a way to go back.
 */
export function useBackState<T>(key: string) {
  const location = useLocation()
  const navigate = useNavigate()
  const state = location.state as Record<string, unknown> | null
  const value = state?.[key] as T | undefined

  const set = (next: T) => navigate(location.pathname, { state: { ...state, [key]: next }, replace: value !== undefined })
  const clear = () => {
    // Escape, the scrim and the dialog can all ask at once.
    if (value === undefined || popping) return
    popping = true
    setTimeout(() => (popping = false), 500)
    markInAppBack()
    navigate(-1)
  }
  return [value, set, clear] as const
}
