import { useCallback, useEffect, useState } from 'react'
import type { RoomView } from './game'
export interface Pass {
  code: string
  token: string
}
export function stored(code: string, host: boolean): Pass | null {
  const invite = new URLSearchParams(location.hash.slice(1)).get('pass')
  if (invite && /^[a-f0-9-]{36}$/i.test(invite)) {
    const pass = { code, token: invite }
    try {
      save(pass, host)
    } catch {
      /* private browsing may block storage */
    }
    return pass
  }
  try {
    const token = localStorage.getItem(
      'heist.' + code + (host ? '.host' : '.player'),
    )
    return token ? { code, token } : null
  } catch {
    return null
  }
}
export function save(pass: Pass, host: boolean) {
  localStorage.setItem(
    'heist.' + pass.code + (host ? '.host' : '.player'),
    pass.token,
  )
}
export async function api<T = RoomView>(
  path: string,
  body?: unknown,
  key?: string,
) {
  const res = await fetch(path, {
    method: body === undefined ? 'GET' : 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(key ? { Authorization: 'Bearer ' + key } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  const data = (await res.json()) as T & { error?: string }
  if (!res.ok)
    throw new Error(data.error || 'The request failed. Please retry.')
  return data as T
}
export function useRoom(pass: Pass | null) {
  const [room, setRoom] = useState<RoomView | null>(null),
    [connection, setConnection] = useState('Connecting…')
  useEffect(() => {
    setRoom(null)
    if (!pass) return
    let stopped = false,
      ws: WebSocket | undefined,
      timer = 0
    const prefix = '/api/rooms/' + pass.code
    function connect() {
      if (stopped || !pass) return
      ws = new WebSocket(
        (location.protocol === 'https:' ? 'wss://' : 'ws://') +
          location.host +
          prefix +
          '/live',
      )
      ws.onopen = () => ws?.send(pass.token)
      ws.onmessage = (e) => {
        if (!stopped) {
          setRoom(JSON.parse(e.data))
          setConnection('Live')
        }
      }
      ws.onerror = () => ws?.close()
      ws.onclose = (e) => {
        if (stopped) return
        setConnection(
          e.code === 1008
            ? 'Crew pass expired. Rejoin the room.'
            : 'Reconnecting…',
        )
        if (e.code !== 1008) timer = window.setTimeout(connect, 1300)
      }
    }
    setConnection('Connecting…')
    api(prefix + '/view', undefined, pass.token)
      .then((data) => {
        if (!stopped) {
          setRoom(data)
          connect()
        }
      })
      .catch((e) => {
        if (!stopped) setConnection(e.message)
      })
    return () => {
      stopped = true
      clearTimeout(timer)
      if (ws && ws.readyState < 2) ws.close()
    }
  }, [pass])
  const action = useCallback(
    async (body: unknown) => {
      if (!pass) return
      const next = await api(
        '/api/rooms/' + pass.code + '/action',
        body,
        pass.token,
      )
      // Asynchronous turns also work when a network blocks the live socket.
      if (next.remote) setRoom(next)
    },
    [pass],
  )
  return { room, connection, action }
}
