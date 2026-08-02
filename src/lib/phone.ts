export const US_PHONE_PREFIX = '+1 '
export const US_PHONE_PLACEHOLDER = '+1 (555) 123-4567'

/** Strip to 10-digit US national number (no country code). */
export function usPhoneDigits(value: string): string {
  let digits = value.replace(/\D/g, '')
  if (digits.startsWith('1')) digits = digits.slice(1)
  return digits.slice(0, 10)
}

/** Format typed input as +1 (XXX) XXX-XXXX */
export function formatUSPhoneInput(value: string): string {
  const digits = usPhoneDigits(value)
  if (digits.length === 0) return US_PHONE_PREFIX
  if (digits.length <= 3) return `+1 (${digits}`
  if (digits.length <= 6) return `+1 (${digits.slice(0, 3)}) ${digits.slice(3)}`
  return `+1 (${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`
}

/** Format any stored/raw value for display. */
export function formatUSPhoneDisplay(value: string): string {
  const digits = usPhoneDigits(value)
  if (digits.length !== 10) return value
  return `+1 (${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`
}

export function isValidUSPhone(value: string): boolean {
  return usPhoneDigits(value).length === 10
}
