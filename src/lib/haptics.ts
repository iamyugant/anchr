/** A short tick on devices that support vibration. iOS ignores it. */
export function haptic(pattern: number | number[] = 10) {
  if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(pattern)
}
