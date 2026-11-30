import { useId, useLayoutEffect, useRef, useState } from 'react'
import { Lightbulb, TrainFront } from 'lucide-react'
import { tone } from './audio'
import {
  cellCenter,
  initialTrack,
  railPoint,
  railway,
  segment,
  traceTrain,
} from './postPuzzles'

const names = ['A', 'B', 'C']
type Props = {
  seed: number
  sound: boolean
  deliver: (turns: number[]) => Promise<void>
}
export default function ParcelRailway({ seed, sound, deliver }: Props) {
  const id = useId().replace(/:/g, '')
  const [turns, setTurns] = useState(() => initialTrack(seed))
  const [trip, setTrip] = useState<'idle' | 'moving' | 'arrived'>('idle')
  const [message, setMessage] = useState('')
  const travel = useRef<SVGPathElement>(null),
    engine = useRef<SVGGElement>(null),
    coach = useRef<SVGGElement>(null),
    trail = useRef<SVGPathElement>(null)
  const finish = useRef<(ok: boolean) => void>(() => {})
  const route = traceTrain(seed, turns)
  const tiles = railway(seed)
  const nextSwitch = turns.findIndex((n) => n % 4 !== 0)
  function rotate(index: number) {
    if (trip !== 'idle') return
    engine.current?.setAttribute('transform', 'translate(24 168)')
    coach.current?.setAttribute('transform', 'translate(0 168)')
    setTurns((t) => t.map((v, i) => (i === index ? v + 1 : v)))
    setMessage('')
    if (sound) tone(250 + index * 70, 0.09, 0, 'triangle')
  }
  function hint() {
    const i = nextSwitch
    setMessage(
      i === -1
        ? 'All three switches line up. Send the express.'
        : 'Give switch ' +
            names[i] +
            ' ' +
            (4 - (turns[i] % 4)) +
            ' more quarter-turn' +
            (turns[i] % 4 === 3 ? '' : 's') +
            '.',
    )
  }
  finish.current = (ok) => {
    if (!ok) {
      setMessage(
        'End of the line! Follow the rails from the engine and look for a gap.',
      )
      setTrip('idle')
      if (sound) tone(164, 0.24)
      return
    }
    setTrip('arrived')
    setMessage('')
    if (sound) {
      tone(523, 0.25)
      tone(784, 0.5, 0.15)
    }
  }
  useLayoutEffect(() => {
    if (trip !== 'moving') return
    const path = travel.current!,
      train = engine.current!,
      track = trail.current!
    const length = path.getTotalLength(),
      duration = matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 1
        : 1000 + length * 3.6
    let raf = 0
    const start = performance.now()
    function place(car: SVGGElement, distance: number) {
      if (distance < 0) {
        car.setAttribute('transform', `translate(${24 + distance} 168)`)
        return
      }
      const p = path.getPointAtLength(distance),
        a = path.getPointAtLength(Math.max(0, distance - 0.7)),
        b = path.getPointAtLength(Math.min(length, distance + 0.7))
      car.setAttribute(
        'transform',
        `translate(${p.x} ${p.y}) rotate(${(Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI})`,
      )
    }
    const animate = (now: number) => {
      const t = Math.min(1, (now - start) / duration),
        dist = length * (t * t * (3 - 2 * t))
      place(train, dist)
      place(coach.current!, dist - 26)
      track.style.strokeDasharray = dist + ' ' + (length + 1)
      if (t < 1) raf = requestAnimationFrame(animate)
      else finish.current(route.arrived)
    }
    raf = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(raf)
  }, [trip, route.path, route.arrived])
  const [saving, setSaving] = useState(false)
  async function continueGame() {
    setSaving(true)
    try {
      await deliver(turns.map((n) => n % 4))
    } catch (e) {
      setMessage((e as Error).message)
      setSaving(false)
    }
  }
  return (
    <section className="rail-ticket">
      <h2>Connect the railway</h2>
      <p aria-live="polite">
        {trip === 'arrived'
          ? 'Your key arrived. Continue to the bell tower.'
          : trip === 'moving'
            ? 'The train is carrying your key to the vault.'
            : route.arrived
              ? 'The tracks connect. Send the train.'
              : `Tap switch ${names[nextSwitch]} until its rails meet the tracks on both sides.`}
      </p>
      <div className={'rail-frame ' + (trip === 'moving' ? 'in-motion' : '')}>
        <svg
          className="rail-map"
          viewBox="0 0 432 303"
          aria-label="A snowy railway with three turnable switches. The engine starts on the left and the vault is on the right."
        >
          <defs>
            <linearGradient id={id + 'night'} x2=".3" y2="1">
              <stop stopColor="#172e3c" />
              <stop offset="1" stopColor="#395a53" />
            </linearGradient>
            <radialGradient id={id + 'light'}>
              <stop stopColor="#ffe59b" stopOpacity=".9" />
              <stop offset="1" stopColor="#ffcf6d" stopOpacity="0" />
            </radialGradient>
            <linearGradient id={id + 'gold'} x2="1" y2="1">
              <stop stopColor="#f3d69a" />
              <stop offset=".5" stopColor="#a67936" />
              <stop offset="1" stopColor="#e7c278" />
            </linearGradient>
            <g id={id + 'pine'}>
              <path d="M0 6V-14" stroke="#957957" strokeWidth="2" />
              <path d="m0-24-6 11h3l-7 11H9l-6-11h3Z" fill="#0d3934" />
              <path
                d="m0-24-6 11 6-3 6 3Zm-5 15-5 7 9-3 10 3-4-7-5 2Z"
                fill="#bdcfc5"
              />
            </g>
            <g id={id + 'house'}>
              <path d="M-11-1h22v12h-22z" fill="#a45542" />
              <path d="m-15 0 14-13 16 13z" fill="#e6dbc4" />
              <path d="m-7 3 4 0v5h-4zm9 0h4v5H2z" fill="#ffdb88" />
              <path d="M4-12v-5h3v8" fill="#9f8b74" />
            </g>
          </defs>
          <rect width="432" height="303" fill={'url(#' + id + 'night)'} />
          <g aria-hidden="true">
            <path
              d="M354 14a11 11 0 1 0 11 15 13 13 0 0 1-11-15Z"
              fill="#f5e3ad"
            />
            <path
              d="M-10 48Q62-5 110 18t81 8q39-17 64-11"
              fill="none"
              stroke="#8fd4b2"
              strokeWidth="7"
              opacity=".13"
            />
            <path
              d="M-10 47Q62-5 110 18t81 8q39-17 64-11"
              fill="none"
              stroke="#b2ead0"
              strokeWidth="1"
              opacity=".32"
            />
          </g>
          <path
            d="m0 74 54-41 30 20 40-34 45 34 62-41 48 30 38-23 37 26 39-30 39 24v61H0Z"
            fill="#668083"
          />
          <path
            d="m0 75 54-42 19 13-19-6-17 12 4-8zm89-21 35-35 24 18-24-9-9 7-3-3zm99-16 43-26 30 19-27-10-17 6 3-4z"
            fill="#b9ccc5"
          />
          <path
            d="M0 78Q80 35 159 71T315 65Q380 37 432 55V303H0"
            fill="#304e48"
          />
          <path
            d="M0 286Q60 234 144 257T284 252Q365 223 432 248V303H0"
            fill="#bbc9b9"
          />
          <path
            d="M0 298q90-43 155-22t150-2q87-31 127-22v51H0"
            fill="#e1dccc"
          />
          {Array.from({ length: 43 }, (_, i) => (
            <circle
              key={i}
              className="rail-snow"
              cx={(i * 83 + 7) % 430}
              cy={(i * 37 + 2) % 296}
              r={i % 3 === 0 ? 1.5 : 0.8}
              fill="#fff6da"
              opacity=".75"
              style={{ animationDelay: -(i % 11) * 0.38 + 's' }}
            />
          ))}
          {[
            [15, 92, 0.8],
            [45, 112, 1],
            [26, 122, 0.6],
            [80, 58, 0.6],
            [191, 52, 0.53],
            [254, 54, 0.7],
            [375, 97, 0.9],
            [407, 89, 1.2],
            [395, 102, 0.65],
            [29, 255, 1.4],
            [53, 270, 1.05],
            [385, 262, 1.2],
            [410, 274, 1.45],
            [133, 288, 0.85],
            [165, 277, 0.63],
            [299, 284, 0.7],
          ].map(([x, y, s], i) => (
            <use
              key={i}
              href={'#' + id + 'pine'}
              transform={`translate(${x} ${y}) scale(${s})`}
            />
          ))}
          {Array.from({ length: 12 }, (_, cell) => cell)
            .filter((c) => !tiles.some((t) => t.cell === c))
            .map((c) => {
              const p = cellCenter(c)
              return (
                <g key={c} transform={`translate(${p.x} ${p.y})`}>
                  <use href={'#' + id + 'house'} />
                  <use
                    transform="translate(18 10) scale(.65)"
                    href={'#' + id + 'pine'}
                  />
                </g>
              )
            })}
          <path d="M24 168h48m288 0h46" className="rail-bed" />
          <path d="M24 168h48m288 0h46" className="rail-metal" />
          {tiles.map((tile) => {
            const { x, y } = cellCenter(tile.cell),
              index = tile.switchIndex,
              active = index >= 0
            const line =
              'M ' +
              railPoint(tile.cell, tile.sides[0]).join(' ') +
              ' ' +
              segment(tile.cell, ...tile.sides)
            const sides = ['north', 'east', 'south', 'west']
            return (
              <g
                key={tile.cell}
                className={active ? 'rail-switch' : undefined}
                role={active ? 'button' : undefined}
                tabIndex={active && trip === 'idle' ? 0 : undefined}
                aria-disabled={active ? trip !== 'idle' : undefined}
                aria-label={
                  active
                    ? 'Turn switch ' +
                      names[index] +
                      ', ' +
                      tile.sides
                        .map((s) => sides[(s + turns[index]) % 4])
                        .join(' to ')
                    : undefined
                }
                onClick={active ? () => rotate(index) : undefined}
                onKeyDown={
                  active
                    ? (e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault()
                          rotate(index)
                        }
                      }
                    : undefined
                }
              >
                {active && (
                  <>
                    <circle
                      cx={x}
                      cy={y}
                      r="33"
                      fill={turns[index] % 4 === 0 ? '#345b4a' : '#454434'}
                      stroke={index === nextSwitch ? '#fff1af' : '#e1be77'}
                      strokeWidth={index === nextSwitch ? 3.5 : 2}
                      strokeDasharray={index === nextSwitch ? '7 3' : undefined}
                    />
                    <circle
                      cx={x}
                      cy={y}
                      r="29.5"
                      fill="none"
                      stroke="#a58b5a"
                      strokeDasharray="1 4"
                    />
                  </>
                )}
                <g
                  style={{
                    transformOrigin: `${x}px ${y}px`,
                    transform: `rotate(${active ? turns[index] * 90 : 0}deg)`,
                    transition: 'transform .32s cubic-bezier(.18,.8,.26,1)',
                  }}
                >
                  <path d={line} className="rail-bed" />
                  <path d={line} className="rail-sleepers" />
                  <path d={line} className="rail-metal" />
                  <path d={line} className="rail-center" />
                </g>
                {active && (
                  <>
                    <rect
                      x={x - 31}
                      y={y - 31}
                      width="17"
                      height="17"
                      rx="5"
                      fill="#e7cb8f"
                      stroke="#73552c"
                    />
                    <text
                      x={x - 22.5}
                      y={y - 18.5}
                      textAnchor="middle"
                      fontSize="11"
                      fill="#45391f"
                      fontFamily="monospace"
                    >
                      {turns[index] % 4 === 0 ? '✓' : names[index]}
                    </text>
                    <rect
                      x={x - 35}
                      y={y - 35}
                      width="70"
                      height="70"
                      fill="transparent"
                    />
                  </>
                )}
              </g>
            )
          })}
          <g transform="translate(404 167)">
            <circle r="21" fill={'url(#' + id + 'light)'} />
            <path
              d="M-11 7v-18h21V7"
              fill="#b55147"
              stroke="#e1be77"
              strokeWidth="1.5"
            />
            <path d="m-15-11 14-13 17 13Z" fill="#efdfbf" />
            <rect x="-5" y="-7" width="9" height="13" rx="3" fill="#ffda81" />
          </g>
          <path ref={travel} d={route.path} fill="none" stroke="none" />
          {trip !== 'idle' && (
            <path
              ref={trail}
              className="train-trail"
              d={route.path}
              style={{ strokeDasharray: trip === 'arrived' ? 'none' : '0 999' }}
            />
          )}
          <g
            ref={coach}
            transform="translate(0 168)"
            aria-hidden="true"
            pointerEvents="none"
          >
            <rect
              x="-10"
              y="-6"
              width="20"
              height="12"
              rx="3"
              fill="#a64944"
              stroke="#e3c188"
              strokeWidth="1.4"
            />
            <path d="M-7-1H7M0-5V5" stroke="#efd89c" strokeWidth="2" />
            <path d="M10 0h5" stroke="#ceae73" strokeWidth="2" />
          </g>
          <g
            ref={engine}
            transform={
              trip === 'arrived' ? 'translate(405 168)' : 'translate(24 168)'
            }
            aria-hidden="true"
            pointerEvents="none"
          >
            <ellipse cx="17" rx="17" ry="10" fill={'url(#' + id + 'light)'} />
            <path d="M-15-7h29v14h-29z" fill="#1d2422" stroke="#e8bb70" />
            <rect
              x="-14"
              y="-8"
              width="11"
              height="16"
              rx="2"
              fill="#9e3841"
              stroke="#ecc78a"
            />
            <rect x="-11" y="-5" width="5" height="10" rx="1" fill="#ffe0a1" />
            <rect
              x="-2"
              y="-5"
              width="15"
              height="10"
              rx="4"
              fill="#347165"
              stroke="#e0b76f"
            />
            <circle cx="9" r="3.1" fill="#25302b" stroke="#d3b674" />
            <circle cx="14" r="2.1" fill="#fff3ac" />
            <g className="train-steam">
              {[0, 1, 2].map((i) => (
                <circle
                  key={i}
                  cx="8"
                  cy="-1"
                  r="2.6"
                  fill="#f8efda"
                  style={{ animationDelay: -i * 0.36 + 's' }}
                />
              ))}
            </g>
          </g>
          <text className="map-label" x="20" y="198">
            DEPOT
          </text>
          <text className="map-label" x="383" y="198">
            VAULT
          </text>
        </svg>
        {trip === 'arrived' && (
          <div className="key-delivery" aria-live="polite">
            <div className="key-ticket">
              <span>North Pole Railways</span>
              <svg viewBox="0 0 130 50" aria-hidden="true">
                <g
                  transform="rotate(-12 65 25)"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path
                    d="M44 25h62m-5 0v11h-9v-9m-8-2v7"
                    fill="none"
                    stroke="#885d29"
                    strokeWidth="8"
                  />
                  <path
                    d="M44 23h62m-5 0v11h-9v-9m-8-2v7"
                    fill="none"
                    stroke="#dbb36b"
                    strokeWidth="6"
                  />
                  <path
                    d="M45 24q0 9-9 11-6 8-13 2-9 1-11-8-6-8 1-14 4-10 14-6 10-4 13 5 6 2 5 10Z"
                    fill="#c9a054"
                    stroke="#856027"
                    strokeWidth="2"
                  />
                  <circle
                    cx="27"
                    cy="23"
                    r="7"
                    fill="#f7edcf"
                    stroke="#96723e"
                  />
                </g>
              </svg>
              <strong>The vault key</strong>
              <small>Delivered by night express</small>
            </div>
          </div>
        )}
      </div>
      <div className="rail-actions">
        <button
          className="primary"
          disabled={trip === 'moving' || saving || !route.arrived}
          onClick={() => {
            if (trip === 'arrived') void continueGame()
            else {
              setMessage('')
              setTrip('moving')
              if (sound) tone(620, 0.45, 0, 'sine')
            }
          }}
        >
          <TrainFront size={18} />
          {trip === 'arrived'
            ? 'Continue to the bells'
            : trip === 'moving'
              ? 'Express en route…'
              : 'Send the train'}
        </button>
        {trip === 'idle' && !route.arrived && (
          <button className="hint-link" onClick={hint}>
            <Lightbulb size={16} />
            Need a clue?
          </button>
        )}
      </div>
      <p className="puzzle-status" aria-live="polite">
        {message}
      </p>
    </section>
  )
}
