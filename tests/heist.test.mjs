import test from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'vite'

test(
  'ten connected agents can complete the heist and recover only their own draw',
  { timeout: 45000 },
  async (t) => {
    const server = await createServer({
      logLevel: 'error',
      server: { host: '127.0.0.1', port: 0 },
    })
    await server.listen()
    t.after(() => server.close())
    const base = 'http://127.0.0.1:' + server.httpServer.address().port
    async function request(path, body, key, status = 200) {
      const res = await fetch(base + path, {
        method: body === undefined ? 'GET' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(key ? { Authorization: 'Bearer ' + key } : {}),
        },
        body: JSON.stringify(body),
      })
      const data = await res.json()
      assert.equal(res.status, status, JSON.stringify(data))
      return data
    }
    const { code, token: host } = await request('/api/rooms', {
      budget: '₹1000',
      date: '2026-12-24',
    })
    const path = '/api/rooms/' + code
    const action = (key, body, status) =>
      request(path + '/action', body, key, status)
    const view = (key) => request(path + '/view', undefined, key)
    function live(key) {
      const ws = new WebSocket(base.replace('http', 'ws') + path + '/live')
      const messages = []
      ws.addEventListener('open', () => ws.send(key))
      ws.addEventListener('message', (ev) => messages.push(JSON.parse(ev.data)))
      t.after(() => ws.close())
      return { ws, messages }
    }
    async function eventually(check) {
      for (let i = 0; i < 100; i++) {
        if (check()) return
        await new Promise((r) => setTimeout(r, 20))
      }
      assert.fail('Live room update did not arrive')
    }
    const screen = live(host)
    await eventually(() => screen.messages.length)
    await action(host, { type: 'start' }, 409)
    const agents = await Promise.all(
      Array.from({ length: 10 }, async (_, i) => {
        const token = crypto.randomUUID(),
          name = 'Player ' + i,
          fields = { name, alias: 'Alias ' + i, hint: 'Gift ' + i }
        const room = await request(path + '/join', fields, token)
        return { token, name, id: room.me, fields, ...live(token) }
      }),
    )
    assert.equal(
      (await request(path + '/join', agents[0].fields, agents[0].token)).crew
        .length,
      10,
    )
    await request(
      path + '/join',
      { name: 'Eleven', alias: 'Extra' },
      crypto.randomUUID(),
      409,
    )
    await action(agents[0].token, { type: 'start' }, 409)
    const started = await action(host, { type: 'start' })
    assert.equal(new Set(started.crew.map((p) => p.role)).size, 10)
    await eventually(() =>
      agents.every((p) => p.messages.at(-1)?.phase === 'heist'),
    )
    const byRole = started.crew
      .toSorted((a, b) => a.role - b.role)
      .map((p) => agents.find((a) => a.id === p.id))
    const choices = [
      ['Mailroom', 'Toy shop', 'Stables', 'Boiler room'],
      ['Candy stripes', 'Gingerbread men', 'Snowflakes', 'Fir trees'],
      ['Silent Night', 'Jingle Bells', 'Deck the Halls', 'O Christmas Tree'],
      ['12', '25', '39', '48'],
      ['Reindeer', 'Holly leaf', 'Polar star', 'Sleigh'],
    ]
    for (let job = 0; job < 5; job++) {
      const reader = byRole[job * 2].token,
        actor = byRole[job * 2 + 1].token
      for (let step = 0; step < (job === 3 ? 3 : 1); step++) {
        const intel = await view(reader)
        const choice = choices[job].indexOf(intel.clue)
        assert.ok(choice >= 0)
        assert.equal((await view(actor)).clue, undefined)
        await action(reader, { type: 'solve', choice, step }, 409)
        await action(
          actor,
          { type: 'solve', choice: (choice + 1) % 4, step },
          400,
        )
        await action(actor, { type: 'solve', choice, step })
      }
    }
    await eventually(() => screen.messages.at(-1)?.phase === 'crack')
    await action(agents[0].token, { type: 'hold', down: true })
    agents[0].ws.close()
    await eventually(() => screen.messages.at(-1)?.held.length === 0)
    const restored = live(agents[0].token)
    await eventually(() => restored.messages.at(-1)?.me === agents[0].id)
    await Promise.all(
      agents.map((p) => action(p.token, { type: 'hold', down: true })),
    )
    await eventually(() => screen.messages.at(-1)?.phase === 'reveal')
    const recipients = await Promise.all(
      agents.map(async (p) => {
        const final = await view(p.token)
        assert.notEqual(final.recipient.name, p.name)
        assert.equal(
          final.recipient.hint,
          'Gift ' + final.recipient.name.split(' ')[1],
        )
        assert.deepEqual(final.recipient, (await view(p.token)).recipient)
        assert.equal(final.budget, '₹1000')
        assert.equal(final.date, '2026-12-24')
        return final.recipient.name
      }),
    )
    assert.equal(new Set(recipients).size, 10)
    assert.ok(
      screen.messages.every(
        (v) =>
          !JSON.stringify(v).includes('recipient') &&
          !JSON.stringify(v).includes('Gift ') &&
          !JSON.stringify(v).includes(agents[0].token),
      ),
    )
    await request(path + '/view', undefined, crypto.randomUUID(), 403)
  },
)

test('remote agents can finish separately, retry and revisit their own permanent match', async (t) => {
  const server = await createServer({
    logLevel: 'error',
    server: { host: '127.0.0.1', port: 0 },
  })
  await server.listen()
  t.after(() => server.close())
  const base =
    'http://127.0.0.1:' + server.httpServer.address().port + '/api/rooms'
  async function call(path, body, key, status = 200) {
    const res = await fetch(base + path, {
      method: body === undefined ? 'GET' : 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(key ? { Authorization: 'Bearer ' + key } : {}),
      },
      body: JSON.stringify(body),
    })
    const data = await res.json()
    assert.equal(res.status, status, JSON.stringify(data))
    return data
  }
  const names = Array.from({ length: 10 }, (_, i) => 'Agent ' + i)
  await call('', { mode: 'remote', names: ['Sam', 'sam', 'Jo'] }, null, 400)
  const { code, token } = await call('', {
    mode: 'remote',
    names,
    budget: '£20',
  })
  const view = (key) => call('/' + code + '/view', undefined, key)
  const act = (key, action, status) =>
    call('/' + code + '/action', action, key, status)
  const { invites } = await view(token)
  assert.equal(invites.length, 10)
  await call(
    '/' + code + '/join',
    { name: 'Uninvited', alias: 'Extra' },
    crypto.randomUUID(),
    403,
  )
  const matches = []
  for (const agent of invites) {
    const member = await view(agent.pass)
    assert.equal(member.invites, undefined)
    assert.equal(member.recipient, undefined)
    assert.equal(member.crew.length, 1)
    const seed = member.puzzle.seed
    assert.equal(member.puzzle.stage, 'rail')
    await act(agent.pass, { type: 'crack', turns: [0, 0, 0] }, 409)
    await act(agent.pass, { type: 'route', turns: [1, 1, 1] }, 400)
    await act(agent.pass, { type: 'route', turns: [0, 0, 0] })
    assert.equal((await view(agent.pass)).puzzle.stage, 'bells')
    await act(agent.pass, { type: 'crack', turns: [0, 0, 0] }, 409)
    await act(agent.pass, { type: 'bells', notes: [0, 0, 0, 0] }, 400)
    const first = seed % 3,
      second = (first + 1 + ((seed >> 2) % 2)) % 3
    await act(agent.pass, {
      type: 'bells',
      notes: [first, second, 3 - first - second, seed & 1 ? first : second],
    })
    assert.equal((await view(agent.pass)).puzzle.stage, 'dial')
    await act(agent.pass, { type: 'crack', turns: [0, 0, 0] }, 400)
    const turns = []
    for (let i = 0; i < 3; i++)
      turns.push(
        ((i ? turns[i - 1] : 0) + 12 - (1 + ((seed >> (i * 2)) % 5))) % 6,
      )
    const action = { type: 'crack', turns }
    const [a, b] = await Promise.all([
      act(agent.pass, action),
      act(agent.pass, action),
    ])
    assert.equal(a.recipient.name, b.recipient.name)
    assert.notEqual(a.recipient.name, agent.name)
    assert.equal((await view(agent.pass)).recipient.name, a.recipient.name)
    matches.push(a.recipient.name)
    assert.equal(
      (await view(token)).invites.filter((p) => p.unlocked).length,
      matches.length,
    )
  }
  assert.equal(new Set(matches).size, 10)
  const recipient = invites.find((p) => p.name === matches[0])
  await act(recipient.pass, { type: 'hint', hint: 'Coffee beans' })
  assert.equal((await view(invites[0].pass)).recipient.hint, 'Coffee beans')
  assert.equal((await view(token)).recipient, undefined)
})
