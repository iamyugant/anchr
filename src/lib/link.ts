import { isValidUSPhone, formatUSPhoneInput } from '@/lib/phone'

/** A link that opens the send screen filled in. It never sends anything by itself. */
export function requestLink(phone: string, amount: number) {
  const base = new URL(import.meta.env.BASE_URL, window.location.origin).href
  const hash = import.meta.env.BASE_URL !== '/' ? '#/' : ''
  const query = new URLSearchParams({ to: phone.replace(/\D/g, ''), ...(amount > 0 ? { amount: String(amount) } : {}) })
  return `${base}${hash}send?${query}`
}

export function readRequest(search: string) {
  const query = new URLSearchParams(search)
  const to = formatUSPhoneInput(query.get('to') ?? '')
  if (!isValidUSPhone(to)) return null
  const amount = query.get('amount') ?? ''
  return { recipient: to, amount: /^\d{1,6}(\.\d{1,2})?$/.test(amount) ? amount : '' }
}

/** Only links made by this app are followed; anything else in a code is ignored. */
export function readScanned(text: string) {
  try {
    const url = new URL(text)
    if (url.origin !== window.location.origin) return null
    const route = url.hash.startsWith('#/') ? url.hash.slice(1) : url.pathname
    if (!/\/send\?/.test(route)) return null
    return readRequest(route.slice(route.indexOf('?')))
  } catch {
    return null
  }
}
