import { useState } from 'react'
import RemoteRoom from './RemoteRoom'
import type { RoomView } from './game'
const sample: RoomView = {
  code: 'SAMPLE',
  phase: 'lobby',
  remote: true,
  host: false,
  me: 'guest',
  crew: [{ id: 'guest', name: 'Guest', alias: 'Guest', role: -1 }],
  done: [],
  held: [],
  budget: '',
  date: '',
  puzzle: { seed: 19, stage: 'rail' },
}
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
          name: 'The postmaster',
          hint: 'A tin of ginger biscuits for the night shift.',
        },
      }))
  }
  return (
    <>
      <RemoteRoom key={run} room={room} practice action={play} sound={sound} />
      {room.recipient && (
        <div className="practice-exit">
          <a className="secondary" href="/">
            Back to the post office
          </a>
          <button
            className="hint-link"
            onClick={() => {
              setRoom(sample)
              setRun((n) => n + 1)
              window.scrollTo(0, 0)
            }}
          >
            Play again
          </button>
        </div>
      )}
    </>
  )
}
