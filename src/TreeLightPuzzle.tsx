import { useState } from 'react'
import { ArrowRight, Sparkles, Star } from 'lucide-react'
import { celesta, magicSparkle, sleighBells, tone } from './audio'
import { buzz } from './haptics'

interface OrnamentDef {
  id: number
  name: string
  emoji: string
  color: string
  tier: number
  x: number
  y: number
  hz: number
}

const ornaments: OrnamentDef[] = [
  { id: 0, name: 'Holly Bauble', emoji: '🔴', color: '#d93848', tier: 0, x: 145, y: 268, hz: 523.25 },
  { id: 1, name: 'Golden Bell', emoji: '🔔', color: '#f3c668', tier: 1, x: 230, y: 214, hz: 659.25 },
  { id: 2, name: 'Frost Crystal', emoji: '❄️', color: '#8ad8f0', tier: 2, x: 162, y: 158, hz: 783.99 },
  { id: 3, name: 'Candy Cane', emoji: '🍬', color: '#ff6f7d', tier: 3, x: 210, y: 108, hz: 987.77 },
]

const tierBulbs = [
  [
    [102, 272],
    [130, 280],
    [164, 286],
    [198, 288],
    [232, 284],
    [266, 276],
    [288, 266],
  ],
  [
    [116, 218],
    [148, 228],
    [182, 232],
    [216, 230],
    [248, 224],
    [272, 212],
  ],
  [
    [134, 166],
    [164, 174],
    [194, 176],
    [224, 172],
    [252, 162],
  ],
  [
    [154, 114],
    [182, 120],
    [208, 120],
    [234, 112],
  ],
]

export default function TreeLightPuzzle({
  sound,
  onComplete,
}: {
  seed: number
  sound: boolean
  onComplete: () => Promise<void>
}) {
  const [placed, setPlaced] = useState<number[]>([])
  const [selected, setSelected] = useState<number | null>(0)
  const [starLit, setStarLit] = useState(false)
  const [message, setMessage] = useState('')
  const [saving, setSaving] = useState(false)

  const allPlaced = placed.length === ornaments.length
  const nextUnplaced = ornaments.find((o) => !placed.includes(o.id))

  function pickOrnament(id: number) {
    if (placed.includes(id) || starLit) return
    setSelected(id)
    setMessage('')
    if (sound) celesta(ornaments[id].hz, 0.35, 0, 0.07)
  }

  function tapHook(hookId: number) {
    if (placed.includes(hookId) || starLit) return
    const active = selected !== null && !placed.includes(selected) ? selected : nextUnplaced?.id
    if (active === undefined) return
    if (active !== hookId) {
      setMessage(`Try the matching ${ornaments[active].name} hook on the tree!`)
      if (sound) tone(196, 0.18, 0, 'triangle')
      return
    }
    const next = [...placed, hookId]
    setPlaced(next)
    setMessage('')
    buzz(18)
    const remaining = ornaments.find((o) => !next.includes(o.id))
    setSelected(remaining ? remaining.id : null)
    if (sound) {
      celesta(ornaments[hookId].hz, 0.9, 0, 0.11)
      celesta(ornaments[hookId].hz * 1.25, 0.7, 0.08, 0.06)
      sleighBells(0.45, 0.05)
    }
  }

  function igniteStar() {
    if (!allPlaced || starLit) return
    setStarLit(true)
    setMessage('')
    buzz([25, 40, 60])
    if (sound) magicSparkle()
  }

  async function continueNext() {
    setSaving(true)
    try {
      await onComplete()
    } catch (e) {
      setMessage((e as Error).message)
      setSaving(false)
    }
  }

  return (
    <section className="ritual-card tree-ritual">
      <div className="ritual-head">
        <span className="ritual-badge">
          <Sparkles size={13} /> Ritual 1 of 3 · Light the Tree
        </span>
        <h2>Hang the ornaments &amp; light the star</h2>
        <p aria-live="polite">
          {starLit
            ? 'The Christmas tree is aglow! Continue to the magic snow globe.'
            : allPlaced
              ? 'All four strands are connected! Tap the golden star at the top of the tree.'
              : selected !== null
                ? `Tap the glowing ${ornaments[selected].name} hook on the tree to light up that branch.`
                : 'Pick an ornament from the velvet tray below to hang on the tree.'}
        </p>
      </div>

      <div className="tree-ritual-stage">
        <svg
          className={'ritual-tree-svg ' + (starLit ? 'tree-ignited' : '')}
          viewBox="0 0 380 340"
          aria-label="An interactive Christmas tree with four ornament hooks and a star topper"
        >
          <defs>
            <radialGradient id="ritualStarGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#fff8cc" stopOpacity="0.95" />
              <stop offset="50%" stopColor="#f7c85c" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#f7c85c" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Cozy glowing backdrop */}
          <rect
            width="380"
            height="340"
            rx="12"
            fill={starLit ? '#11372b' : '#0b211a'}
          />
          <circle
            cx="190"
            cy="190"
            r="155"
            fill={starLit ? '#f3c66824' : '#1b473822'}
          />

          {/* Trunk */}
          <rect x="174" y="294" width="32" height="34" rx="4" fill="#593722" />

          {/* Pine tiers */}
          <path
            d="M190 198 L78 300 Q136 310 190 303 Q244 310 302 300 Z"
            fill={placed.includes(0) ? '#1f5e44' : '#133528'}
          />
          <path
            d="M190 148 L96 244 Q146 254 190 247 Q234 254 284 244 Z"
            fill={placed.includes(1) ? '#256c4e' : '#163d2f'}
          />
          <path
            d="M190 100 L118 190 Q156 200 190 193 Q224 200 262 190 Z"
            fill={placed.includes(2) ? '#23664a' : '#153a2c'}
          />
          <path
            d="M190 58 L140 132 Q168 140 190 134 Q212 140 240 132 Z"
            fill={placed.includes(3) ? '#2a7556' : '#184232'}
          />

          {/* Fairy light strands per tier */}
          {tierBulbs.map((bulbs, tierIdx) => {
            const lit = placed.includes(tierIdx) || starLit
            return (
              <g key={tierIdx}>
                <polyline
                  points={bulbs.map(([x, y]) => `${x},${y}`).join(' ')}
                  fill="none"
                  stroke={lit ? '#f6cf78' : '#2d5144'}
                  strokeWidth={lit ? '2.4' : '1.4'}
                  strokeDasharray={lit ? undefined : '4 4'}
                />
                {bulbs.map(([x, y], bi) => (
                  <g key={bi}>
                    {lit && (
                      <circle
                        cx={x}
                        cy={y}
                        r="8"
                        fill="#ffd77d"
                        opacity="0.32"
                        className="bulb-breathe"
                      />
                    )}
                    <circle
                      cx={x}
                      cy={y}
                      r={lit ? '3.4' : '2.2'}
                      fill={lit ? '#fff4c9' : '#3d6355'}
                    />
                  </g>
                ))}
              </g>
            )
          })}

          {/* Ornament Hooks */}
          {ornaments.map((o) => {
            const isPlaced = placed.includes(o.id)
            const isTarget = !isPlaced && selected === o.id
            return (
              <g
                key={o.id}
                className={
                  'tree-hook ' +
                  (isPlaced ? 'is-placed' : isTarget ? 'is-target' : '')
                }
                role="button"
                tabIndex={isPlaced ? -1 : 0}
                aria-label={
                  isPlaced
                    ? `${o.name} hung`
                    : `Hang ${o.name} on tree branch`
                }
                onClick={() => tapHook(o.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    tapHook(o.id)
                  }
                }}
              >
                {isPlaced ? (
                  <>
                    <circle cx={o.x} cy={o.y} r="22" fill={o.color} opacity="0.28" />
                    <circle
                      cx={o.x}
                      cy={o.y}
                      r="15"
                      fill={o.color}
                      stroke="#fff0c2"
                      strokeWidth="2"
                    />
                    <text
                      x={o.x}
                      y={o.y + 5}
                      fontSize="14"
                      textAnchor="middle"
                    >
                      {o.emoji}
                    </text>
                  </>
                ) : (
                  <>
                    <circle
                      cx={o.x}
                      cy={o.y}
                      r={isTarget ? '20' : '16'}
                      fill={isTarget ? '#f7d17a33' : '#102b22cc'}
                      stroke={isTarget ? '#ffe49e' : '#7ea191'}
                      strokeWidth={isTarget ? '2.5' : '1.6'}
                      strokeDasharray="4 3"
                    />
                    <text
                      x={o.x}
                      y={o.y + 5}
                      fontSize="13"
                      textAnchor="middle"
                      opacity={isTarget ? '0.95' : '0.45'}
                    >
                      {o.emoji}
                    </text>
                  </>
                )}
              </g>
            )
          })}

          {/* Tree Topper Star */}
          <g
            className={
              'ritual-star ' +
              (starLit ? 'lit' : allPlaced ? 'ready' : 'dim')
            }
            role="button"
            tabIndex={allPlaced && !starLit ? 0 : -1}
            aria-label={
              starLit
                ? 'Christmas star lit'
                : allPlaced
                  ? 'Light the Christmas star'
                  : 'Hang all ornaments to unlock the star'
            }
            onClick={igniteStar}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                igniteStar()
              }
            }}
          >
            {(allPlaced || starLit) && (
              <circle
                cx="190"
                cy="42"
                r={starLit ? '46' : '32'}
                fill="url(#ritualStarGlow)"
              />
            )}
            <path
              d="M190 15 L196 33 L215 33 L200 44 L205 62 L190 51 L175 62 L180 44 L165 33 L184 33 Z"
              fill={starLit ? '#ffe68f' : allPlaced ? '#f2c86c' : '#35564a'}
              stroke={starLit || allPlaced ? '#fff9dc' : '#5b7c6e'}
              strokeWidth="1.5"
            />
          </g>
        </svg>

        {/* Velvet Ornament Tray */}
        <div className="ornament-tray" role="group" aria-label="Ornament tray">
          {ornaments.map((o) => {
            const isPlaced = placed.includes(o.id)
            const isSel = selected === o.id && !isPlaced
            return (
              <button
                key={o.id}
                type="button"
                className={
                  'tray-ornament ' +
                  (isPlaced ? 'done' : isSel ? 'selected' : '')
                }
                disabled={isPlaced || starLit}
                onClick={() => pickOrnament(o.id)}
              >
                <span className="tray-icon">{o.emoji}</span>
                <span>{o.name}</span>
              </button>
            )
          })}
        </div>
      </div>

      <div className="ritual-actions">
        {starLit ? (
          <button
            className="primary christmas-cta"
            disabled={saving}
            onClick={continueNext}
          >
            {saving ? 'Saving glow…' : 'Continue to the Snow Globe'}{' '}
            <ArrowRight size={17} />
          </button>
        ) : allPlaced ? (
          <button className="primary christmas-cta" onClick={igniteStar}>
            <Star size={17} /> Light the Tree Topper Star
          </button>
        ) : (
          <span className="ritual-counter">
            {placed.length} of {ornaments.length} ornaments hung
          </span>
        )}
      </div>

      {message && (
        <p className="puzzle-status" role="status">
          {message}
        </p>
      )}
    </section>
  )
}
