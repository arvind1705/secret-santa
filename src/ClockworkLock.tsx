import { useRef, useState, type CSSProperties } from 'react'
import { KeyRound, Lightbulb } from 'lucide-react'
import { gearPositions, notches } from './postPuzzles'
import { tone } from './audio'

const labels = ['Left', 'Middle', 'Right']
const teeth = Array.from({ length: 20 }, (_, tooth) =>
  [0, 0.16, 0.57, 0.74, 1]
    .map((f, i) => {
      const a = ((tooth + f) * Math.PI) / 10,
        r = i === 1 || i === 2 ? 61 : 55
      return (
        (70 + r * Math.sin(a)).toFixed(2) +
        ',' +
        (70 - r * Math.cos(a)).toFixed(2)
      )
    })
    .join(' '),
).join(' ')

export default function ClockworkLock({
  seed,
  sound,
  unlock,
}: {
  seed: number
  sound: boolean
  unlock: (turns: number[]) => Promise<void>
}) {
  const [turns, setTurns] = useState([0, 0, 0]),
    [hint, setHint] = useState(''),
    [busy, setBusy] = useState(false)
  const drag = useRef<{ index: number; angle: number; moved: boolean } | null>(
    null,
  )
  const positions = gearPositions(seed, turns),
    matched = positions.filter((v) => v % notches === 0).length
  const nextWheel = positions.findIndex((n) => n % notches !== 0)
  function turn(index: number, delta = 1) {
    if (busy) return
    const next = turns.map((n, i) => (i === index ? n + delta : n))
    const alignment = gearPositions(seed, next)
    setTurns(next)
    setHint('')
    if (sound)
      tone(
        alignment[index] % notches === 0 ? 660 : 210 + index * 54,
        0.15,
        0,
        'triangle',
      )
  }
  function direction(e: React.PointerEvent<HTMLButtonElement>) {
    const box = e.currentTarget.getBoundingClientRect()
    return Math.atan2(
      e.clientY - box.top - box.height / 2,
      e.clientX - box.left - box.width / 2,
    )
  }
  async function open() {
    if (busy) return
    setBusy(true)
    try {
      await unlock(turns.map((n) => ((n % notches) + notches) % notches))
      if (sound) {
        tone(80, 0.5)
        tone(392, 0.45, 0.23)
        tone(588, 0.65, 0.48)
      }
    } catch (e) {
      setHint((e as Error).message)
      setBusy(false)
    }
  }
  return (
    <section className="rail-ticket lock-ticket">
      <h2>Open the vault</h2>
      <p aria-live="polite">
        {matched === 3
          ? 'All three stars point up. Unlock your letter.'
          : `Tap the ${labels[nextWheel].toLowerCase()} wheel until its star points up. Work left to right.`}
      </p>
      <div className={'gear-case ' + (matched === 3 ? 'all-lit' : '')}>
        <div className="gear-bank">
          {positions.map((p, i) => (
            <div className="gear-column" key={i}>
              <div className={'gear-lamp ' + (p % 6 === 0 ? 'aligned' : '')} />
              <i className="gear-marker" />
              <button
                className={
                  'gear-button ' + (i === nextWheel ? 'next-wheel' : '')
                }
                disabled={busy}
                aria-label={`Turn ${labels[i].toLowerCase()} gear, star at ${(((p % 6) + 6) % 6) * 2 || 12} o’clock`}
                onPointerDown={(e) => {
                  drag.current = { index: i, angle: direction(e), moved: false }
                  e.currentTarget.setPointerCapture(e.pointerId)
                }}
                onPointerMove={(e) => {
                  const d = drag.current
                  if (!d || d.index !== i || e.buttons !== 1) return
                  const a = direction(e),
                    delta = Math.atan2(
                      Math.sin(a - d.angle),
                      Math.cos(a - d.angle),
                    )
                  if (Math.abs(delta) > 0.8) {
                    d.angle = a
                    d.moved = true
                    turn(i, Math.sign(delta))
                  }
                }}
                onPointerCancel={() => {
                  drag.current = null
                }}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
                    e.preventDefault()
                    turn(i, e.key === 'ArrowLeft' ? -1 : 1)
                  }
                }}
                onClick={(e) => {
                  if (e.detail === 0 || !drag.current?.moved) turn(i)
                  drag.current = null
                }}
              >
                <svg viewBox="0 0 140 140" aria-hidden="true">
                  <defs>
                    <radialGradient id={'gear' + i} cx=".38" cy=".30" r=".82">
                      <stop stopColor="#ffdf9f" />
                      <stop offset=".45" stopColor="#c79751" />
                      <stop offset=".78" stopColor="#a16c33" />
                      <stop offset="1" stopColor="#e1bb78" />
                    </radialGradient>
                  </defs>
                  <g
                    className="turning-gear"
                    style={{ '--angle': p * 60 + 'deg' } as CSSProperties}
                  >
                    <polygon
                      points={teeth}
                      fill={`url(#gear${i})`}
                      stroke="#ebce8a"
                      strokeWidth="1.1"
                    />
                    <circle
                      cx="70"
                      cy="70"
                      r="47"
                      fill="#38473b"
                      stroke="#785322"
                      strokeWidth="4"
                    />
                    {Array.from({ length: 6 }, (_, n) => (
                      <g key={n} transform={`rotate(${60 * n} 70 70)`}>
                        <path
                          d="m66 60-3-28q7-4 14 0l-3 28z"
                          fill={`url(#gear${i})`}
                        />
                        <circle cx="70" cy="20" r="1.8" fill="#594021" />
                      </g>
                    ))}
                    <circle
                      cx="70"
                      cy="70"
                      r="17"
                      fill={`url(#gear${i})`}
                      stroke="#e9c885"
                    />
                    <circle cx="70" cy="70" r="7" fill="#5f3e21" />
                    <path
                      d="m70 16 2.5 6.2 6.7.2-5.2 4.4 1.6 6.4-5.6-3.4-5.6 3.4 1.6-6.4-5.2-4.4 6.7-.2z"
                      fill="#fff4bb"
                      stroke="#7c5327"
                      strokeWidth=".9"
                    />
                  </g>
                </svg>
              </button>
              <span>{['I', 'II', 'III'][i]}</span>
            </div>
          ))}
        </div>
        <span className="gear-count" aria-live="polite">
          {matched === 3
            ? '✦ All 3 stars aligned — Vault ready ✦'
            : `${matched} / 3 stars aligned`}
        </span>
      </div>
      <div className="rail-actions">
        <button
          className="primary"
          disabled={matched !== 3 || busy}
          onClick={open}
        >
          <KeyRound size={18} />
          {busy ? 'Opening vault…' : 'Enter the Draft Vault'}
        </button>
        <button
          className="hint-link"
          onClick={() => {
            const i = positions.findIndex((n) => n % 6 !== 0)
            if (i < 0) {
              setHint('All aligned. Turn the key.')
              return
            }
            const taps = (notches - (positions[i] % notches)) % notches
            setHint(
              `Work left to right. Tap the ${labels[i].toLowerCase()} wheel ${taps} more ${taps === 1 ? 'time' : 'times'} to light it.`,
            )
          }}
        >
          <Lightbulb size={16} />
          Need a clue?
        </button>
      </div>
      <p className="puzzle-status" aria-live="polite">
        {hint}
      </p>
    </section>
  )
}
