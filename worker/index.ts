import { DurableObject } from 'cloudflare:workers'
import { jobs, type Crew, type Phase, type RoomView } from '../src/game'

import {
  bellMelody,
  aligned,
  notches,
  traceTrain,
  validTurns,
} from '../src/postPuzzles'
interface Env {
  ROOMS: DurableObjectNamespace<HeistRoom>
  ASSETS?: Fetcher
}
interface Player extends Crew {
  token: string
  hint: string
  puzzleSeed?: number
  delivered?: boolean
  bellsHeard?: boolean
  signal?: number[]
  unlocked?: boolean
}
interface State {
  remote?: boolean
  code: string
  host: string
  phase: Phase
  budget: string
  date: string
  players: Player[]
  answers: number[][]
  steps: number[]
  held: string[]
  draw: string[]
}
const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const tokenPattern = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i
function random(n: number) {
  const limit = 256 - (256 % n)
  let v: number
  do {
    v = crypto.getRandomValues(new Uint8Array(1))[0]
  } while (v >= limit)
  return v % n
}
function shuffle<T>(list: T[]) {
  const result = [...list]
  for (let i = result.length - 1; i > 0; i--) {
    const j = random(i + 1)
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}
function drawRecipients(players: Player[]) {
  const ids = players.map((p) => p.id)
  let draw: string[]
  do {
    draw = shuffle(ids)
  } while (draw.some((id, i) => id === ids[i]))
  return draw
}
const err = (message: string, status = 400) =>
  Response.json({ error: message }, { status })
const clean = (value: unknown, length: number) =>
  typeof value === 'string' ? value.trim().slice(0, length) : ''

const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, (ch) =>
    ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    })[ch]!,
  )

export default {
  async fetch(request: Request, env: Env) {
    const url = new URL(request.url)
    const path = url.pathname
    if (!path.startsWith('/api/') && env.ASSETS) {
      const assetRes = await env.ASSETS.fetch(request)
      const contentType = assetRes.headers.get('content-type') || ''
      if (!contentType.includes('text/html')) return assetRes
      let html = await assetRes.text()
      const ogImage = url.origin + '/og-card.jpg'
      html = html.replaceAll('content="/og-card.jpg"', `content="${ogImage}"`)
      const guest = clean(url.searchParams.get('for'), 32)
      if (guest) {
        const safe = escapeHtml(guest)
        const title = `🎄 ${safe}, Reveal Your Secret Santa Match!`
        const desc = `Hey ${safe}! Your Secret Santa draw is ready. Turn your sound ON, light the tree, swirl the snow globe, and find out who you’re gifting this Christmas!`
        html = html
          .replace(/<title>[^<]*<\/title>/, `<title>${title} · Under the Tree</title>`)
          .replaceAll(
            'content="🎄 Reveal Your Secret Santa Match!"',
            `content="${title}"`,
          )
          .replaceAll(
            'content="Your Secret Santa draw is ready! Turn your sound ON, light the tree, swirl the snow globe, and reveal who you’re gifting this Christmas."',
            `content="${desc}"`,
          )
      }
      const headers = new Headers(assetRes.headers)
      headers.delete('content-length')
      return new Response(html, {
        status: assetRes.status,
        statusText: assetRes.statusText,
        headers,
      })
    }
    if (
      request.method === 'POST' &&
      request.headers.get('Origin') &&
      request.headers.get('Origin') !== url.origin
    )
      return err('Request origin is invalid.', 403)
    if (path === '/api/rooms' && request.method === 'POST') {
      const settings = (await request.json().catch(() => null)) as Record<
        string,
        unknown
      > | null
      if (!settings) return err('Enter room settings.')
      let roster: string[] = []
      if (settings.mode === 'remote') {
        if (
          !Array.isArray(settings.names) ||
          settings.names.length < 3 ||
          settings.names.length > 30
        )
          return err('Enter between 3 and 30 names, one per line.')
        roster = settings.names.map((name) => clean(name, 32))
        if (
          roster.some((name) => !name) ||
          new Set(roster.map((name) => name.toLowerCase())).size !==
            roster.length
        )
          return err('Give each agent a different name or nickname.')
      }
      for (let i = 0; i < 5; i++) {
        const code = Array.from(
          { length: 6 },
          () => alphabet[random(alphabet.length)],
        ).join('')
        const room = env.ROOMS.get(env.ROOMS.idFromName(code))
        const result = await room.create(
          code,
          clean(settings.budget, 40),
          clean(settings.date, 64),
          roster,
        )
        if (result) return Response.json(result)
      }
      return err('Try creating the room again.', 503)
    }
    const match = path.match(
      /^\/api\/rooms\/([A-Z2-9]{6})\/(join|view|action|live)$/,
    )
    if (!match) return err('Room not found.', 404)
    return env.ROOMS.get(env.ROOMS.idFromName(match[1])).fetch(request)
  },
}

export class HeistRoom extends DurableObject<Env> {
  private room?: State
  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env)
    ctx.blockConcurrencyWhile(async () => {
      this.room = await ctx.storage.get<State>('room')
    })
  }
  async create(code: string, budget: string, date: string, names: string[]) {
    if (this.room) return null
    const host = crypto.randomUUID()
    const players = names.map((name) => ({
      name,
      alias: name,
      id: crypto.randomUUID(),
      token: crypto.randomUUID(),
      role: -1,
      hint: '',
      puzzleSeed: random(256),
    }))
    this.room = {
      remote: players.length > 0,
      code,
      host,
      phase: 'lobby',
      budget,
      date,
      players,
      answers: jobs.map((_, i) =>
        Array.from({ length: i === 3 ? 3 : 1 }, () => random(4)),
      ),
      steps: [0, 0, 0, 0, 0],
      held: [],
      draw: players.length ? drawRecipients(players) : [],
    }
    await this.ctx.storage.put('room', this.room)
    return { code, token: host }
  }
  private view(key: string): RoomView | null {
    const r = this.room!
    const p = r.players.find((p) => p.token === key)
    if (!p && key !== r.host) return null
    const result: RoomView = {
      code: r.code,
      phase: r.phase,
      budget: r.budget,
      date: r.date,
      crew: r.players.map(({ id, name, alias, role }) => ({
        id,
        name,
        alias,
        role,
      })),
      done: r.steps.map((v, i) => v === r.answers[i].length),
      held: r.held,
      me: p?.id,
      host: key === r.host,
    }
    if (r.remote) {
      result.remote = true
      if (result.host) {
        result.invites = r.players.map((agent) => ({
          name: agent.name,
          id: agent.id,
          unlocked: !!agent.unlocked,
          pass: agent.token,
        }))
      } else if (p) {
        result.crew = result.crew.filter((agent) => agent.id === p.id)
        result.puzzle = {
          seed: p.puzzleSeed ?? parseInt(p.id.slice(0, 2), 16),
          stage: p.bellsHeard ? 'dial' : p.delivered ? 'bells' : 'rail',
        }
        if (p.signal) result.signal = p.signal
        result.myHint = p.hint
        if (p.unlocked) {
          const target = r.players.find(
            (agent) => agent.id === r.draw[r.players.indexOf(p)],
          )!
          result.recipient = { name: target.name, hint: target.hint }
          result.draftPool = shuffle(
            r.players
              .filter((agent) => agent.id !== p.id)
              .map((agent) => agent.name),
          )
        }
      }
      return result
    }
    if (result.host && result.done[2]) result.record = r.answers[2][0]
    if (p && r.phase === 'heist') {
      const i = Math.floor(p.role / 2)
      result.step = r.steps[i]
      if (p.role % 2 === 0 && !result.done[i])
        result.clue = jobs[i].options[r.answers[i][r.steps[i]]]
    }
    if (p && r.phase === 'reveal') {
      const recipient = r.players.find(
        (person) => person.id === r.draw[r.players.indexOf(p)],
      )!
      result.recipient = { name: recipient.name, hint: recipient.hint }
    }
    return result
  }
  private async persist() {
    await this.ctx.storage.put('room', this.room!)
    for (const ws of this.ctx.getWebSockets()) {
      try {
        const view = this.view(ws.deserializeAttachment())
        if (view) ws.send(JSON.stringify(view))
      } catch {
        /* disconnected */
      }
    }
  }
  async fetch(req: Request) {
    const r = this.room
    if (!r)
      return err('No heist with that code. Check the six characters.', 404)
    const path = new URL(req.url).pathname.split('/').pop()
    if (path === 'live' && req.headers.get('Upgrade') === 'websocket') {
      const pair = new WebSocketPair()
      this.ctx.acceptWebSocket(pair[1])
      return new Response(null, { status: 101, webSocket: pair[0] })
    }
    const key = req.headers.get('Authorization')?.replace(/^Bearer /, '') || ''
    if (path === 'view' && req.method === 'GET') {
      const view = this.view(key)
      return view
        ? Response.json(view)
        : err('Join this room to get your crew pass.', 403)
    }
    if (req.method !== 'POST') return err('Unsupported request.', 405)
    const b = (await req.json().catch(() => null)) as Record<
      string,
      unknown
    > | null
    if (!b) return err('Missing request.')
    if (r.remote) {
      if (path === 'join')
        return err('Open the personal invitation from your host.', 403)
      const player = r.players.find((p) => p.token === key)
      if (path !== 'action' || !player)
        return err('A personal invitation is required.', 403)
      if (b.type === 'hint') player.hint = clean(b.hint, 160)
      else if (b.type === 'route' || b.type === 'bells' || b.type === 'crack') {
        const seed = player.puzzleSeed ?? parseInt(player.id.slice(0, 2), 16)
        if (b.type === 'route') {
          if (!validTurns(b.turns, 4) || !traceTrain(seed, b.turns).arrived)
            return err('The rails do not reach the vault yet.')
          player.delivered = true
        } else if (b.type === 'bells') {
          if (!player.delivered) return err('Deliver the train first.', 409)
          const notes = b.notes
          if (
            !Array.isArray(notes) ||
            notes.length !== 4 ||
            !bellMelody(seed).every((n, i) => notes[i] === n)
          )
            return err('Play the tune again and repeat the four notes.')
          player.bellsHeard = true
        } else {
          if (!player.bellsHeard)
            return err('Finish the bell tower first.', 409)
          if (!validTurns(b.turns, notches) || !aligned(seed, b.turns))
            return err('Line up all three stars.')
          player.unlocked = true
        }
      } else if (b.type === 'unlock' && player.signal) {
        if (
          !Array.isArray(b.signal) ||
          b.signal.length !== 3 ||
          !b.signal.every((n, i) => n === player.signal?.[i])
        )
          return err('The lock reset. Try the three symbols again.')
        player.unlocked = true
      } else return err('That action is unavailable.', 409)
      await this.persist()
      return Response.json(this.view(key))
    }
    if (path === 'join') {
      if (!tokenPattern.test(key)) return err('Missing crew pass.')
      if (r.players.some((p) => p.token === key))
        return Response.json(this.view(key))
      if (r.phase !== 'lobby' || r.players.length >= 10)
        return err('This crew is full or already on the job.', 409)
      const name = clean(b.name, 32),
        alias = clean(b.alias, 32)
      if (!name || !alias) return err('Enter your name and agent alias.')
      if (
        r.players.some(
          (p) =>
            p.name.toLowerCase() === name.toLowerCase() ||
            p.alias.toLowerCase() === alias.toLowerCase(),
        )
      )
        return err('That name or alias is already on the crew.')
      r.players.push({
        id: crypto.randomUUID(),
        token: key,
        name,
        alias,
        hint: clean(b.hint, 160),
        role: -1,
      })
    } else if (path === 'action') {
      const p = r.players.find((p) => p.token === key)
      if (
        b.type === 'start' &&
        r.host === key &&
        r.phase === 'lobby' &&
        r.players.length === 10
      ) {
        const roles = shuffle([...Array(10).keys()])
        r.players.forEach((p, i) => (p.role = roles[i]))
        r.phase = 'heist'
      } else if (
        b.type === 'solve' &&
        r.phase === 'heist' &&
        p &&
        p.role % 2 === 1
      ) {
        const i = Math.floor(p.role / 2)
        if (r.steps[i] !== b.step || r.steps[i] >= r.answers[i].length)
          return err('Your partner already cleared this step.', 409)
        if (r.answers[i][r.steps[i]] !== b.choice)
          return err(
            i === 4
              ? 'Permit rejected. Check the seal with your forger.'
              : 'No luck. Check with your partner and try again.',
          )
        r.steps[i]++
        if (r.steps.every((s, i) => s === r.answers[i].length))
          r.phase = 'crack'
      } else if (b.type === 'hold' && p && r.phase === 'crack') {
        if (typeof b.down !== 'boolean') return err('Invalid hold.')
        r.held = r.held.filter((id) => id !== p.id)
        if (b.down) r.held.push(p.id)
        if (r.held.length === 10) {
          r.draw = drawRecipients(r.players)
          r.phase = 'reveal'
        }
      } else return err('That action is unavailable.', 409)
    } else return err('Unknown action.', 404)
    await this.persist()
    return Response.json(this.view(key))
  }
  webSocketMessage(ws: WebSocket, message: string | ArrayBuffer) {
    const key = typeof message === 'string' ? message : ''
    const view = this.room && this.view(key)
    if (!view) {
      ws.close(1008, 'Invalid pass')
      return
    }
    ws.serializeAttachment(key)
    ws.send(JSON.stringify(view))
  }
  async webSocketClose(ws: WebSocket) {
    const key = ws.deserializeAttachment()
    ws.close(1000)
    if (!this.room || this.room.phase !== 'crack') return
    if (
      this.ctx
        .getWebSockets()
        .some((s) => s !== ws && s.deserializeAttachment() === key)
    )
      return
    const p = this.room.players.find((p) => p.token === key)
    if (p && this.room.held.includes(p.id)) {
      this.room.held = this.room.held.filter((id) => id !== p.id)
      await this.persist()
    }
  }
}
