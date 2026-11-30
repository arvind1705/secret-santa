import { useEffect, useRef, useState, type ReactNode } from 'react'
import {
  Calendar,
  Download,
  Gift,
  RotateCcw,
  Snowflake,
  Sparkles,
  Wallet,
} from 'lucide-react'
import { tone } from './audio'
import { downloadDraftTicket } from './draftTicket'

interface Props {
  playerName: string
  recipient: { name: string; hint: string }
  draftPool?: string[]
  budget?: string
  date?: string
  code: string
  sound: boolean
  stamps: ReactNode
  onRevealChange?: (revealed: boolean) => void
}

const fallbackNames = [
  'North Star',
  'Holly',
  'Jingle',
  'Mistletoe',
  'Solstice',
  'Snowdrop',
  'Noel',
  'Tinsel',
]

function launchConfetti(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return () => {}
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  const w = window.innerWidth,
    h = window.innerHeight
  canvas.width = w * dpr
  canvas.height = h * dpr
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

  const colors = [
    '#f3cf82',
    '#e4a84f',
    '#a93647',
    '#fff4d6',
    '#4c947d',
    '#d94a59',
  ]
  const particles = Array.from({ length: 130 }, (_, i) => {
    const angle =
      -Math.PI / 2 + (Math.random() - 0.5) * 1.65 + (i % 2 === 0 ? -0.15 : 0.15)
    const speed = 420 + Math.random() * 640
    return {
      x: w * (0.28 + Math.random() * 0.44),
      y: h * 0.52,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 120,
      w: 6 + Math.random() * 7,
      h: 4 + Math.random() * 8,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 11,
      color: colors[i % colors.length],
      star: i % 5 === 0,
      life: 1,
    }
  })

  let raf = 0,
    last = performance.now()
  const tick = (now: number) => {
    const dt = Math.min(0.04, (now - last) / 1000)
    last = now
    ctx.clearRect(0, 0, w, h)
    let alive = 0
    for (const p of particles) {
      p.vy += 880 * dt
      p.vx *= 0.992
      p.x += p.vx * dt
      p.y += p.vy * dt
      p.rot += p.vrot * dt
      p.life -= dt * 0.34
      if (p.life > 0 && p.y < h + 40) {
        alive++
        ctx.save()
        ctx.globalAlpha = Math.max(0, Math.min(1, p.life * 1.4))
        ctx.translate(p.x, p.y)
        ctx.rotate(p.rot)
        ctx.fillStyle = p.color
        if (p.star) {
          ctx.font = `${Math.round(p.w * 1.5)}px serif`
          ctx.fillText('✦', -p.w / 2, p.w / 2)
        } else {
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h)
        }
        ctx.restore()
      }
    }
    if (alive > 0) raf = requestAnimationFrame(tick)
    else ctx.clearRect(0, 0, w, h)
  }
  raf = requestAnimationFrame(tick)
  return () => cancelAnimationFrame(raf)
}

export default function DraftReveal({
  playerName,
  recipient,
  draftPool,
  budget,
  date,
  code,
  sound,
  stamps,
  onRevealChange,
}: Props) {
  const [stage, setStage] = useState<'sealed' | 'breaking' | 'drafting' | 'revealed'>(
    'sealed',
  )
  const [reelIndex, setReelIndex] = useState(0)
  const [reelNames, setReelNames] = useState<string[]>([])
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50 })
  const confettiRef = useRef<HTMLCanvasElement>(null)
  const timers = useRef<number[]>([])
  const soundRef = useRef(sound)
  soundRef.current = sound

  function clearTimers() {
    timers.current.forEach(clearTimeout)
    timers.current = []
  }

  useEffect(() => clearTimers, [])

  useEffect(() => {
    onRevealChange?.(stage === 'revealed')
  }, [stage, onRevealChange])

  useEffect(() => {
    if (stage !== 'revealed') return
    if (soundRef.current) {
      ;[392, 494, 587, 784, 988].forEach((hz, i) =>
        tone(hz, i === 4 ? 0.95 : 0.55, i * 0.11, 'sine'),
      )
      tone(196, 0.8, 0.05, 'triangle')
    }
    if (
      confettiRef.current &&
      !matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return launchConfetti(confettiRef.current)
    }
  }, [stage])

  function startCeremony() {
    if (stage !== 'sealed') return
    clearTimers()
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) {
      setStage('revealed')
      return
    }
    setStage('breaking')
    if (soundRef.current) {
      tone(220, 0.18, 0, 'triangle')
      tone(330, 0.2, 0.09, 'sine')
    }
    const pool = (
      draftPool && draftPool.length > 1 ? draftPool : fallbackNames
    ).filter((n) => n !== recipient.name)
    const sequence: string[] = []
    const totalSpins = 16
    for (let i = 0; i < totalSpins; i++) {
      sequence.push(pool[i % pool.length])
    }
    sequence.push(recipient.name)
    setReelNames(sequence)
    setReelIndex(0)

    const t0 = window.setTimeout(() => {
      setStage('drafting')
      let elapsed = 0
      for (let step = 1; step <= totalSpins; step++) {
        // Exponential ease-out intervals for dramatic slot deceleration
        const progress = step / totalSpins
        const delay = Math.round(70 + Math.pow(progress, 2.5) * 320)
        elapsed += delay
        const idx = step
        timers.current.push(
          window.setTimeout(() => {
            setReelIndex(idx)
            if (soundRef.current) {
              const pitch = 340 + Math.round((idx / totalSpins) * 280)
              tone(pitch, 0.09, 0, 'triangle')
            }
          }, elapsed),
        )
      }
      timers.current.push(
        window.setTimeout(() => {
          setStage('revealed')
        }, elapsed + 440),
      )
    }, 520)
    timers.current.push(t0)
  }

  function replay() {
    clearTimers()
    setStage('sealed')
  }

  function handleMove(e: React.PointerEvent<HTMLDivElement>) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const rect = e.currentTarget.getBoundingClientRect()
    const x = (e.clientX - rect.left) / rect.width
    const y = (e.clientY - rect.top) / rect.height
    setTilt({
      rx: (0.5 - y) * 10,
      ry: (x - 0.5) * 12,
      gx: x * 100,
      gy: y * 100,
    })
  }

  function resetTilt() {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50 })
  }

  const prevName =
    reelNames[(reelIndex - 1 + reelNames.length) % Math.max(1, reelNames.length)]
  const activeName = reelNames[reelIndex] || recipient.name
  const nextName =
    reelNames[(reelIndex + 1) % Math.max(1, reelNames.length)]

  return (
    <>
      <canvas className="draft-confetti" ref={confettiRef} aria-hidden="true" />
      <section
        className={`letter-sheet private-letter draft-ceremony stage-${stage}`}
      >
        {stamps}

        {stage === 'sealed' || stage === 'breaking' ? (
          <div className="draft-sealed-wrap">
            <div className="draft-eyebrow-row">
              <span className="post-eyebrow">
                <Sparkles size={13} /> All 3 draft stops cleared
              </span>
              <span className="draft-room-tag">ROOM {code}</span>
            </div>
            <h2>
              Your Secret Santa Draft, <em>{playerName}</em>
            </h2>
            <p className="draft-lead">
              The vault is unlocked and your sealed match is inside. Break the
              crimson wax seal to spin the draft reel and claim your official
              Secret Santa ticket.
            </p>
            <button
              className={
                'wax-envelope draft-envelope' +
                (stage === 'breaking' ? ' unsealing' : '')
              }
              disabled={stage === 'breaking'}
              onClick={startCeremony}
            >
              <span className="envelope-stars" aria-hidden="true" />
              <span className="flap" />
              <span className="envelope-to">
                CONFIDENTIAL · FOR {playerName.toUpperCase()} ONLY
              </span>
              <span className="seal draft-seal">
                <Snowflake size={26} />
              </span>
              <span className="wax-label">Break the wax seal to draft</span>
            </button>
          </div>
        ) : stage === 'drafting' ? (
          <div className="draft-roulette" aria-live="polite">
            <span className="post-eyebrow">
              <Sparkles size={13} /> Drawing from Santa’s vault…
            </span>
            <h2>Selecting your Secret Santa match</h2>
            <div className="reel-window" aria-hidden="true">
              <div className="reel-pointer left" />
              <div className="reel-pointer right" />
              <div className="reel-item ghost">{prevName}</div>
              <div
                key={reelIndex}
                className={
                  'reel-item active ' +
                  (reelIndex === reelNames.length - 1 ? 'locked' : '')
                }
              >
                {activeName}
              </div>
              <div className="reel-item ghost">{nextName}</div>
            </div>
            <p className="reel-caption">
              {reelIndex === reelNames.length - 1
                ? 'Match locked in! Sealing your golden ticket…'
                : 'Shuffling the North Pole roster…'}
            </p>
          </div>
        ) : (
          <div className="draft-revealed-wrap">
            <div
              className="keepsake-ticket"
              onPointerMove={handleMove}
              onPointerLeave={resetTilt}
              style={
                {
                  '--rx': tilt.rx + 'deg',
                  '--ry': tilt.ry + 'deg',
                  '--gx': tilt.gx + '%',
                  '--gy': tilt.gy + '%',
                } as React.CSSProperties
              }
            >
              <div className="foil-sheen" aria-hidden="true" />
              <div className="ticket-top">
                <span className="ticket-kicker">
                  ✦ OFFICIAL SECRET SANTA DRAFT ✦
                </span>
                <span className="ticket-code">PASS #{code}</span>
              </div>

              <div className="ticket-body">
                <p className="ticket-for">
                  Assigned to <strong>{playerName}</strong> — You’re gifting
                </p>
                <h2 className="recipient-spotlight">
                  <em>{recipient.name}</em>
                </h2>
                <div className="gold-divider" aria-hidden="true">
                  <span />
                  <Gift size={16} />
                  <span />
                </div>

                {recipient.hint ? (
                  <blockquote className="wishlist-note">
                    <small>WISH LIST NOTE</small>“{recipient.hint}”
                  </blockquote>
                ) : (
                  <p className="wishlist-empty">
                    No gift hint yet—check back with your link once{' '}
                    {recipient.name} leaves a note.
                  </p>
                )}

                {(budget || date) && (
                  <div className="ticket-meta">
                    {budget && (
                      <span>
                        <Wallet size={14} /> Budget · <strong>{budget}</strong>
                      </span>
                    )}
                    {date && (
                      <span>
                        <Calendar size={14} /> Exchange · <strong>{date}</strong>
                      </span>
                    )}
                  </div>
                )}
              </div>

              <div className="ticket-foot">
                <span>Keep this match secret until Christmas</span>
                <span className="ticket-seal-mini" aria-hidden="true">
                  <Snowflake size={14} /> SEALED
                </span>
              </div>
            </div>

            <div className="draft-actions">
              <button
                className="primary"
                onClick={() =>
                  downloadDraftTicket({
                    playerName,
                    recipientName: recipient.name,
                    recipientHint: recipient.hint,
                    budget,
                    date,
                    code,
                  })
                }
              >
                <Download size={16} /> Save keepsake ticket
              </button>
              <button className="secondary" onClick={replay}>
                <RotateCcw size={15} /> Replay reveal
              </button>
            </div>
            <p className="post-count draft-return-note">
              Your personal link will always bring you back to this Secret Santa
              ticket.
            </p>
          </div>
        )}
      </section>
    </>
  )
}
