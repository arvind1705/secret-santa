import { useEffect, useRef, useState } from 'react'
import {
  Calendar,
  Check,
  Download,
  Gift,
  RotateCcw,
  Scissors,
  Share2,
  Snowflake,
  Sparkles,
  Wallet,
} from 'lucide-react'
import {
  celesta,
  magicSparkle,
  paperCrinkle,
  playChristmasFanfare,
  sleighBells,
} from './audio'
import { buzz } from './haptics'
import { downloadDraftTicket } from './draftTicket'

interface Props {
  playerName: string
  recipient?: { name: string; hint: string }
  draftPool?: string[]
  budget?: string
  date?: string
  code: string
  sound: boolean
  alreadyUnlocked: boolean
  onUnlock?: () => Promise<void>
}

const fallbackNames = [
  'Clara',
  'Noah',
  'Maya',
  'Arjun',
  'Priya',
  'Liam',
  'Zoya',
  'Kabir',
]

const ornamentColors = ['#c92a3e', '#1f7a58', '#d89f3c', '#b3344a', '#2c6f8c']

function launchChristmasConfetti(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return () => {}
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  const w = window.innerWidth,
    h = window.innerHeight
  canvas.width = w * dpr
  canvas.height = h * dpr
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

  const colors = [
    '#ffe08a',
    '#e3b254',
    '#d93848',
    '#fff7e4',
    '#2f8f6b',
    '#ff6b7a',
  ]
  const particles = Array.from({ length: 155 }, (_, i) => {
    const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.8
    const speed = 460 + Math.random() * 680
    return {
      x: w * (0.24 + Math.random() * 0.52),
      y: h * 0.54,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 140,
      w: 6 + Math.random() * 8,
      h: 4 + Math.random() * 8,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 12,
      color: colors[i % colors.length],
      shape: i % 6 === 0 ? 'star' : i % 5 === 0 ? 'flake' : 'foil',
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
      p.vy += 860 * dt
      p.vx *= 0.992
      p.x += p.vx * dt
      p.y += p.vy * dt
      p.rot += p.vrot * dt
      p.life -= dt * 0.31
      if (p.life > 0 && p.y < h + 50) {
        alive++
        ctx.save()
        ctx.globalAlpha = Math.max(0, Math.min(1, p.life * 1.35))
        ctx.translate(p.x, p.y)
        ctx.rotate(p.rot)
        ctx.fillStyle = p.color
        if (p.shape === 'star') {
          ctx.font = `${Math.round(p.w * 1.6)}px serif`
          ctx.fillText('✦', -p.w / 2, p.w / 2)
        } else if (p.shape === 'flake') {
          ctx.font = `${Math.round(p.w * 1.5)}px serif`
          ctx.fillText('❄', -p.w / 2, p.w / 2)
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

export default function GiftUnwrapReveal({
  playerName,
  recipient,
  draftPool,
  budget,
  date,
  code,
  sound,
  alreadyUnlocked,
  onUnlock,
}: Props) {
  const [stage, setStage] = useState<
    'ribbon' | 'paper' | 'unlocking' | 'carousel' | 'revealed'
  >(alreadyUnlocked ? 'revealed' : 'ribbon')
  const [celebrateOnReveal, setCelebrateOnReveal] = useState(!alreadyUnlocked)
  const [ribbonPct, setRibbonPct] = useState(0)
  const [tornPct, setTornPct] = useState(0)
  const [spinNames, setSpinNames] = useState<string[]>([])
  const [spinIdx, setSpinIdx] = useState(0)
  const [sharedFlex, setSharedFlex] = useState(false)
  const [error, setError] = useState('')
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50 })

  const paperCanvasRef = useRef<HTMLCanvasElement>(null)
  const confettiRef = useRef<HTMLCanvasElement>(null)
  const lastCrinkleRef = useRef(0)
  const lastMeasureRef = useRef(0)
  const timersRef = useRef<number[]>([])
  const soundRef = useRef(sound)
  soundRef.current = sound

  function clearTimers() {
    timersRef.current.forEach(clearTimeout)
    timersRef.current = []
  }

  useEffect(() => clearTimers, [])

  // Paint festive holly wrapping paper on the tear-away canvas when entering 'paper' stage
  useEffect(() => {
    if (stage !== 'paper') return
    const canvas = paperCanvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const W = 380,
      H = 220
    canvas.width = W
    canvas.height = H

    // Lush ruby-crimson wrapping paper base
    const grad = ctx.createLinearGradient(0, 0, W, H)
    grad.addColorStop(0, '#c72b3e')
    grad.addColorStop(0.5, '#a21f31')
    grad.addColorStop(1, '#7d1624')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, W, H)

    // Diagonal gold foil candy stripes
    ctx.strokeStyle = 'rgba(247, 211, 128, 0.24)'
    ctx.lineWidth = 10
    for (let x = -H; x < W + H; x += 40) {
      ctx.beginPath()
      ctx.moveTo(x, 0)
      ctx.lineTo(x + H, H)
      ctx.stroke()
    }

    // Gold stars & snowflakes printed on the wrapping paper
    ctx.fillStyle = 'rgba(255, 232, 168, 0.72)'
    ctx.font = '18px serif'
    for (let row = 0; row < 5; row++) {
      for (let col = 0; col < 8; col++) {
        const px = col * 52 + (row % 2) * 26 + 12
        const py = row * 48 + 26
        ctx.fillText((row + col) % 2 === 0 ? '❄' : '✦', px, py)
      }
    }

    // Glossy sheen highlight
    const sheen = ctx.createLinearGradient(0, 0, 0, H)
    sheen.addColorStop(0, 'rgba(255, 255, 255, 0.16)')
    sheen.addColorStop(0.5, 'rgba(255, 255, 255, 0)')
    sheen.addColorStop(1, 'rgba(0, 0, 0, 0.18)')
    ctx.fillStyle = sheen
    ctx.fillRect(0, 0, W, H)
  }, [stage])

  // Start Ornament Carousel once recipient arrives after unlocking
  useEffect(() => {
    if (stage !== 'unlocking' || !recipient) return
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) {
      setStage('revealed')
      return
    }
    const pool = (
      draftPool && draftPool.length > 1 ? draftPool : fallbackNames
    ).filter((n) => n !== recipient.name)
    const seq: string[] = []
    const spins = 15
    for (let i = 0; i < spins; i++) seq.push(pool[i % pool.length])
    seq.push(recipient.name)
    setSpinNames(seq)
    setSpinIdx(0)
    setStage('carousel')

    clearTimers()
    let elapsed = 0
    for (let step = 1; step <= spins; step++) {
      const progress = step / spins
      const delay = Math.round(72 + Math.pow(progress, 2.4) * 310)
      elapsed += delay
      const idx = step
      timersRef.current.push(
        window.setTimeout(() => {
          setSpinIdx(idx)
          if (soundRef.current) {
            const notes = [523.25, 587.33, 659.25, 783.99, 880, 987.77]
            celesta(notes[idx % notes.length], 0.32, 0, 0.085)
          }
        }, elapsed),
      )
    }
    timersRef.current.push(
      window.setTimeout(() => {
        setStage('revealed')
      }, elapsed + 540),
    )
  }, [stage, recipient, draftPool])

  // Confetti + Christmas Fanfare + celebration haptic when revealed!
  useEffect(() => {
    if (stage !== 'revealed' || !celebrateOnReveal) return
    buzz([40, 45, 40, 60, 120])
    if (soundRef.current) {
      playChristmasFanfare()
    }
    if (
      confettiRef.current &&
      !matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return launchChristmasConfetti(confettiRef.current)
    }
  }, [stage, celebrateOnReveal])

  function onRibbonChange(val: number) {
    setRibbonPct(val)
    const now = performance.now()
    if (soundRef.current && now - lastCrinkleRef.current > 180) {
      lastCrinkleRef.current = now
      sleighBells(0.35 + val * 0.005)
    }
    if (val >= 94) {
      setRibbonPct(100)
      buzz([25, 35, 25])
      if (soundRef.current) magicSparkle()
      window.setTimeout(() => setStage('paper'), 260)
    }
  }

  async function finishUnwrap() {
    if (stage === 'unlocking' || stage === 'carousel') return
    setStage('unlocking')
    setError('')
    if (soundRef.current) {
      paperCrinkle(1)
      sleighBells(0.9, 0.08)
    }
    if (onUnlock && !recipient) {
      try {
        await onUnlock()
      } catch (e) {
        setError((e as Error).message)
        setStage('paper')
      }
    }
  }

  function ripAt(e: React.PointerEvent<HTMLCanvasElement>) {
    if (stage !== 'paper') return
    if (e.pointerType === 'mouse' && e.buttons === 0) return
    const canvas = paperCanvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const rect = canvas.getBoundingClientRect()
    const x = ((e.clientX - rect.left) / rect.width) * canvas.width
    const y = ((e.clientY - rect.top) / rect.height) * canvas.height

    ctx.save()
    ctx.globalCompositeOperation = 'destination-out'
    ctx.fillStyle = '#000'
    ctx.beginPath()
    // Organic torn-paper ragged circle
    for (let a = 0; a < Math.PI * 2; a += 0.45) {
      const r = 24 + Math.random() * 14
      const px = x + Math.cos(a) * r
      const py = y + Math.sin(a) * r
      if (a === 0) ctx.moveTo(px, py)
      else ctx.lineTo(px, py)
    }
    ctx.closePath()
    ctx.fill()
    ctx.restore()

    const now = performance.now()
    if (soundRef.current && now - lastCrinkleRef.current > 110) {
      lastCrinkleRef.current = now
      paperCrinkle(0.75)
      buzz(10)
    }

    // Measure actual erased pixels on the canvas (sampled stride = 4 for instant speed)
    if (now - lastMeasureRef.current < 70) return
    lastMeasureRef.current = now
    const img = ctx.getImageData(0, 0, canvas.width, canvas.height).data
    let cleared = 0,
      sampled = 0
    for (let i = 3; i < img.length; i += 16) {
      sampled++
      if (img[i] < 20) cleared++
    }
    const pct = Math.min(100, Math.round((cleared / sampled) * 100))
    setTornPct(pct)
    if (pct >= 82) {
      void finishUnwrap()
    }
  }

  function replayUnwrap() {
    clearTimers()
    setCelebrateOnReveal(true)
    setRibbonPct(0)
    setTornPct(0)
    setStage('ribbon')
  }

  function handleTiltMove(e: React.PointerEvent<HTMLDivElement>) {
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

  const prevName =
    spinNames[(spinIdx - 1 + spinNames.length) % Math.max(1, spinNames.length)]
  const activeName = spinNames[spinIdx] || recipient?.name || ''
  const nextName = spinNames[(spinIdx + 1) % Math.max(1, spinNames.length)]
  const activeColor = ornamentColors[spinIdx % ornamentColors.length]

  return (
    <>
      <canvas className="draft-confetti" ref={confettiRef} aria-hidden="true" />
      <section className={`ritual-card unwrap-ritual stage-${stage}`}>
        {stage === 'ribbon' && (
          <div className="unwrap-stage-inner">
            <div className="ritual-head">
              <span className="ritual-badge">
                <Gift size={13} /> Final Step · Reveal Your Match
              </span>
              <h2>
                Your Secret Santa draw, <em>{playerName}</em>
              </h2>
              <p>
                Your mystery name box is waiting under the tree. Slide the
                golden satin bow across to untie it and reveal who you’re
                gifting!
              </p>
            </div>

            <div className="present-box-visual">
              <div className="present-glow-halo" aria-hidden="true" />
              <div className="present-tag">
                <span>FOR: {playerName.toUpperCase()}</span>
                <small>SECRET SANTA MATCH INSIDE</small>
              </div>
              <div className="present-ribbon-v" aria-hidden="true" />
              <div
                className="present-ribbon-h"
                style={{ opacity: 1 - ribbonPct / 130 }}
                aria-hidden="true"
              />
              <div
                className="present-bow-knot"
                style={{
                  transform: `translateX(${ribbonPct * 0.7}px) rotate(${ribbonPct * 0.25}deg)`,
                }}
                aria-hidden="true"
              >
                🎀
              </div>
            </div>

            <div className="ribbon-pull-control">
              <label htmlFor="ribbon-slider" className="ribbon-pull-label">
                Pull the satin ribbon to untie
              </label>
              <input
                id="ribbon-slider"
                type="range"
                min={0}
                max={100}
                value={ribbonPct}
                onChange={(e) => onRibbonChange(Number(e.target.value))}
                className="ribbon-slider"
              />
              <button
                type="button"
                className="secondary ribbon-quick-btn"
                onClick={() => onRibbonChange(100)}
              >
                <Sparkles size={15} /> Tap to untie bow
              </button>
            </div>
          </div>
        )}

        {stage === 'paper' && (
          <div className="unwrap-stage-inner">
            <div className="ritual-head">
              <span className="ritual-badge">
                <Scissors size={13} /> Ribbon untied!
              </span>
              <h2>Rip open the wrapping paper!</h2>
              <p aria-live="polite">
                Swipe or rub across the holly paper with your finger or mouse to
                tear it open ({tornPct}% unwrapped).
              </p>
            </div>

            <div className="paper-tear-stage">
              <div className="golden-lid-under" aria-hidden="true">
                <Sparkles size={34} />
                <strong>YOUR SECRET SANTA MATCH IS INSIDE</strong>
                <span>Keep tearing…</span>
              </div>
              <canvas
                ref={paperCanvasRef}
                className="wrapping-paper-canvas"
                onPointerDown={ripAt}
                onPointerMove={ripAt}
              />
            </div>

            <div className="ritual-actions">
              <button
                type="button"
                className="primary christmas-cta"
                onClick={() => void finishUnwrap()}
              >
                <Gift size={17} /> Pop the Present Open!
              </button>
            </div>
            {error && (
              <p className="puzzle-status" role="alert">
                {error}
              </p>
            )}
          </div>
        )}

        {(stage === 'unlocking' || stage === 'carousel') && (
          <div className="ornament-carousel-stage" aria-live="polite">
            <div className="sleigh-flyby" aria-hidden="true">
              <span>✨</span>
              <span>🦌</span>
              <span>🦌</span>
              <span>🛷</span>
            </div>
            <div className="starlight-beam" aria-hidden="true" />
            <span className="ritual-badge">
              <Sparkles size={13} /> Present Opened · Spinning the Tree Ornaments
            </span>
            <h2>Who did you draw this Christmas?</h2>

            <div className="ornament-carousel" aria-hidden="true">
              <div className="carousel-bauble ghost">{prevName}</div>
              <div
                key={spinIdx}
                className={
                  'carousel-bauble active ' +
                  (spinIdx === spinNames.length - 1 ? 'locked' : '')
                }
                style={{ '--bauble-bg': activeColor } as React.CSSProperties}
              >
                <span className="bauble-cap" />
                <span className="bauble-name">{activeName}</span>
              </div>
              <div className="carousel-bauble ghost">{nextName}</div>
            </div>

            <p className="carousel-status">
              {spinIdx === spinNames.length - 1
                ? '✦ Found your Secret Santa ornament! ✦'
                : 'Whirling through your friends’ ornaments…'}
            </p>
          </div>
        )}

        {stage === 'revealed' && recipient && (
          <div className="draft-revealed-wrap">
            <div
              className="keepsake-ticket christmas-keepsake"
              onPointerMove={handleTiltMove}
              onPointerLeave={() => setTilt({ rx: 0, ry: 0, gx: 50, gy: 50 })}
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
                  ✦ OFFICIAL SECRET SANTA MATCH · GIFT TAG ✦
                </span>
                <span className="ticket-code">ROOM #{code}</span>
              </div>

              <div className="ticket-body">
                <p className="ticket-for">
                  Unwrapped by <strong>{playerName}</strong> — You are Secret
                  Santa for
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
                    <small>THEIR CHRISTMAS WISH LIST</small>“{recipient.hint}”
                  </blockquote>
                ) : (
                  <p className="wishlist-empty">
                    No gift hint yet—reopen your link anytime to check if{' '}
                    {recipient.name} added a wish-list note.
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
                <span>Shhh… keep your match secret until Christmas!</span>
                <span className="ticket-seal-mini" aria-hidden="true">
                  <Snowflake size={14} /> UNWRAPPED
                </span>
              </div>
            </div>

            <div className="draft-actions">
              <button
                className="primary christmas-cta"
                onClick={() => {
                  if (sound) sleighBells(0.75)
                  downloadDraftTicket({
                    playerName,
                    recipientName: recipient.name,
                    recipientHint: recipient.hint,
                    budget,
                    date,
                    code,
                  })
                }}
              >
                <Download size={16} /> Save Christmas Gift Tag
              </button>
              <button
                className="secondary"
                onClick={async () => {
                  const text = `🎄✨ Just revealed my Secret Santa match Under the Tree! My lips are sealed 🤫🎁 — who’s next?`
                  try {
                    if (navigator.share) {
                      await navigator.share({ text })
                    } else {
                      await navigator.clipboard.writeText(text)
                    }
                    setSharedFlex(true)
                    buzz(16)
                  } catch {
                    /* user cancelled share */
                  }
                }}
              >
                {sharedFlex ? <Check size={15} /> : <Share2 size={15} />}{' '}
                {sharedFlex ? 'Copied for group!' : 'Share spoiler-free'}
              </button>
              <button className="secondary" onClick={replayUnwrap}>
                <RotateCcw size={15} /> Unwrap again
              </button>
            </div>
            <p className="post-count draft-return-note">
              Bookmark your link to revisit your Secret Santa match anytime.
            </p>
          </div>
        )}
      </section>
    </>
  )
}
