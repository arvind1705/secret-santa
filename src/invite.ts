export function inviteUrl(code: string, pass?: string, name?: string) {
  const url = new URL('/', location.origin)
  if (
    import.meta.env.DEV &&
    ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname) &&
    import.meta.env.VITE_HEIST_LAN
  )
    url.hostname = import.meta.env.VITE_HEIST_LAN
  if (name) url.searchParams.set('for', name)
  url.searchParams.set('room', code)
  if (pass) url.hash = new URLSearchParams({ pass }).toString()
  return url.toString()
}
