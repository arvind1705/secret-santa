export function buzz(pattern: number | number[]) {
  try {
    if (
      typeof navigator !== 'undefined' &&
      typeof navigator.vibrate === 'function' &&
      !matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      navigator.vibrate(pattern)
    }
  } catch {
    /* ignore unsupported devices */
  }
}
