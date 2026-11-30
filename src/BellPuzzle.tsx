import { useEffect, useRef, useState } from 'react'
import {
  ArrowRight,
  Bell,
  Moon,
  Music2,
  Play,
  Snowflake,
  Star,
} from 'lucide-react'
import { tone } from './audio'
import { bellMelody } from './postPuzzles'

const bells = [
  { name: 'Moon', Icon: Moon, hz: 392 },
  { name: 'Star', Icon: Star, hz: 494 },
  { name: 'Snow', Icon: Snowflake, hz: 587 },
]
export default function BellPuzzle({
  seed,
  sound,
  deliver,
}: {
  seed: number
  sound: boolean
  deliver: (notes: number[]) => Promise<void>
}) {
  const notes = bellMelody(seed)
  const [phase, setPhase] = useState<'ready' | 'playing' | 'repeat' | 'won'>(
    'ready',
  )
  const [lit, setLit] = useState(-1),
    [input, setInput] = useState<number[]>([]),
    [message, setMessage] = useState(''),
    [busy, setBusy] = useState(false)
  const timers = useRef<number[]>([]),
    soundRef = useRef(sound)
  soundRef.current = sound
  function clear() {
    timers.current.forEach(clearTimeout)
    timers.current = []
  }
  useEffect(() => clear, [])
  function after(ms: number, fn: () => void) {
    timers.current.push(window.setTimeout(fn, ms))
  }
  function ring(n: number) {
    setLit(n)
    if (soundRef.current) {
      tone(bells[n].hz, 0.56)
      tone(bells[n].hz * 2, 0.18, 0, 'sine')
    }
  }
  function listen() {
    clear()
    setInput([])
    setMessage('')
    setPhase('playing')
    setLit(-1)
    notes.forEach((n, i) => {
      after(180 + 760 * i, () => ring(n))
      after(695 + 760 * i, () => setLit(-1))
    })
    after(760 * notes.length, () => setPhase('repeat'))
  }
  function answer(n: number) {
    if (phase !== 'repeat') return
    clear()
    ring(n)
    after(290, () => setLit(-1))
    if (notes[input.length] !== n) {
      setInput([])
      setPhase('ready')
      setMessage('Almost. Play the tune once more.')
      return
    }
    const next = [...input, n]
    setInput(next)
    if (next.length === notes.length) setPhase('won')
  }
  async function next() {
    setBusy(true)
    try {
      await deliver(input)
    } catch (e) {
      setMessage((e as Error).message)
      setBusy(false)
    }
  }
  return (
    <section className="rail-ticket bell-ticket">
      <h2>The bell tower</h2>
      <p aria-live="polite">
        {phase === 'ready'
          ? 'Play the tune. Watch which bells light up and remember their order.'
          : phase === 'playing'
            ? 'Watch the four notes…'
            : phase === 'repeat'
              ? 'Your turn. Ring the four notes in the same order.'
              : 'The bells match. The vault is ready.'}
      </p>
      <div className="bell-loft">
        <div className="bell-beam" aria-hidden="true" />
        <div className="bell-row">
          {bells.map(({ name, Icon }, i) => (
            <button
              className={'tower-bell ' + (lit === i ? 'ringing' : '')}
              aria-label={'Ring ' + name + ' bell'}
              key={name}
              disabled={phase !== 'repeat'}
              onClick={() => answer(i)}
            >
              <span className="bell-rope" />
              <span className="bell-metal">
                <Bell aria-hidden="true" />
                <Icon className="bell-emblem" aria-hidden="true" />
              </span>
              <span className="bell-name">{name}</span>
            </button>
          ))}
        </div>
        <div
          className="music-beads"
          aria-label={input.length + ' of 4 notes repeated'}
        >
          {notes.map((_, i) => (
            <i key={i} className={input.length > i ? 'filled' : ''} />
          ))}
        </div>
        {phase === 'won' && (
          <div className="puzzle-clear-ribbon" aria-live="polite">
            ✦ Bell Tower Stamp Earned ✦
          </div>
        )}
        <span className="sr-note" aria-live="assertive" aria-atomic="true">
          {phase === 'playing' && lit >= 0 ? bells[lit].name : ''}
        </span>
      </div>
      <div className="rail-actions">
        {phase === 'won' ? (
          <button className="primary" disabled={busy} onClick={next}>
            Continue to the vault <ArrowRight size={16} />
          </button>
        ) : (
          <button
            className={phase === 'repeat' ? 'hint-link' : 'primary'}
            disabled={phase === 'playing'}
            onClick={listen}
          >
            {phase === 'playing' ? <Music2 size={17} /> : <Play size={17} />}{' '}
            {phase === 'playing'
              ? 'Playing…'
              : phase === 'repeat'
                ? 'Replay tune'
                : 'Play the tune'}
          </button>
        )}
      </div>
      <p className="puzzle-status" role="status">
        {message}
      </p>
    </section>
  )
}
