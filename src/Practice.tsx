import { useState } from 'react'
import RemoteRoom from './RemoteRoom'
import type { RoomView } from './game'
const sample: RoomView = {
  code: 'DRAFT1',
  phase: 'lobby',
  remote: true,
  host: false,
  me: 'guest',
  crew: [{ id: 'guest', name: 'Guest', alias: 'Guest', role: -1 }],
  done: [],
  held: [],
  budget: '₹1,500',
  date: '2026-12-24',
  puzzle: { seed: 19, stage: 'rail' },
}
const samplePool = [
  'Clara',
  'Arjun',
  'Maya',
  'Noah',
  'Priya',
  'Liam',
  'Zoya',
  'Kabir',
  'Elena',
]
export default function Practice({ sound }: { sound: boolean }) {
  const [room, setRoom] = useState(sample),
    [run, setRun] = useState(0)
  async function play(body: unknown) {
    const move = body as { type: string }
    if (move.type === 'route')
      setRoom((r) => ({ ...r, puzzle: { seed: 19, stage: 'bells' } }))
    if (move.type === 'bells')
      setRoom((r) => ({ ...r, puzzle: { seed: 19, stage: 'dial' } }))
    if (move.type === 'crack')
      setRoom((r) => ({
        ...r,
        recipient: {
          name: 'Clara',
          hint: 'Single-origin coffee beans, vintage vinyls, or a cozy wool scarf.',
        },
        draftPool: samplePool,
      }))
  }
  return (
    <>
      <RemoteRoom key={run} room={room} practice action={play} sound={sound} />
      {room.recipient && (
        <div className="practice-exit">
          <a className="secondary" href="/">
            Back to Secret Santa Draft
          </a>
          <button
            className="hint-link"
            onClick={() => {
              setRoom(sample)
              setRun((n) => n + 1)
              window.scrollTo(0, 0)
            }}
          >
            Play demo again
          </button>
        </div>
      )}
    </>
  )
}
