import { useEffect, useRef, useState } from 'react'
import {
  ArrowRight,
  Bell,
  Gift,
  Lightbulb,
  Play,
  Snowflake,
  Sparkles,
  Star,
  Trees,
} from 'lucide-react'
import {
  activateAudio,
  celesta,
  magicSparkle,
  playJingleFlourish,
  sleighBells,
  tone,
} from './audio'
import { buzz } from './haptics'
import { bellMelody } from './postPuzzles'

const lanterns = [
  { name: 'Holly', Icon: Gift, hz: 523.25, harmony: 329.63, color: '#d93848' },
  { name: 'Pine', Icon: Trees, hz: 587.33, harmony: 392.0, color: '#2b9e6f' },
  { name: 'Star', Icon: Star, hz: 659.25, harmony: 392.0, color: '#f3c668' },
  { name: 'Bell', Icon: Bell, hz: 783.99, harmony: 523.25, color: '#e67e45' },
  { name: 'Snow', Icon: Snowflake, hz: 880.0, harmony: 523.25, color: '#58b4e8' },
]

function randomFiveNoteChime(): number[] {
  const bytes = new Uint8Array(12)
  crypto.getRandomValues(bytes)
  const notes: number[] = []
  let bi = 0
  while (notes.length < 5) {
    const pick = bytes[bi++ % bytes.length] % lanterns.length
    // Avoid back-to-back identical notes so the 5-note melody feels lively & distinct
    if (notes.length > 0 && notes[notes.length - 1] === pick) continue
    notes.push(pick)
  }
  return notes
}

export default function SnowGlobeGame({
  seed,
  sound,
  onComplete,
}: {
  seed: number
  sound: boolean
  onComplete: (notes: number[]) => Promise<void>
}) {
  // Keep server proof compatible while generating a truly random 5-note Christmas chime per player!
  const serverProof = bellMelody(seed)
  const [melody] = useState<number[]>(randomFiveNoteChime)

  const [swirl, setSwirl] = useState(0)
  const [phase, setPhase] = useState<
    'swirl' | 'ready' | 'playing' | 'repeat' | 'won'
  >('swirl')
  const [lit, setLit] = useState(-1)
  const [playStep, setPlayStep] = useState(-1)
  const [input, setInput] = useState<number[]>([])
  const [misses, setMisses] = useState(0)
  const [showOrder, setShowOrder] = useState(false)
  const [message, setMessage] = useState('')
  const [saving, setSaving] = useState(false)

  const canvasRef = useRef<HTMLCanvasElement>(null)
  const energyRef = useRef(0)
  const lastBellRef = useRef(0)
  const lastPtrRef = useRef<{ x: number; y: number } | null>(null)
  const timersRef = useRef<number[]>([])
  const soundRef = useRef(sound)
  soundRef.current = sound

  function clearTimers() {
    timersRef.current.forEach(clearTimeout)
    timersRef.current = []
  }

  useEffect(() => clearTimers, [])

  // Swirling snow particle simulation inside the glass dome
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const size = 296
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = size * dpr
    canvas.height = size * dpr
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

    const flakes = Array.from({ length: 125 }, (_, i) => ({
      x: Math.random() * size,
      y: Math.random() * size,
      vx: (Math.random() - 0.5) * 18,
      vy: 14 + Math.random() * 24,
      r: i % 5 === 0 ? 2.6 : 1 + Math.random() * 1.7,
      gold: i % 5 === 0,
    }))

    let raf = 0,
      last = performance.now()
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches

    function loop(now: number) {
      raf = requestAnimationFrame(loop)
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      ctx!.clearRect(0, 0, size, size)
      energyRef.current = Math.max(0, energyRef.current - dt * 1.4)
      const boost = 1 + energyRef.current * 4.5
      const cx = size / 2,
        cy = size / 2

      for (const f of flakes) {
        if (!reduced) {
          if (energyRef.current > 0.15) {
            const dx = f.x - cx,
              dy = f.y - cy
            f.vx += (-dy * 0.045 - dx * 0.008) * energyRef.current
            f.vy += (dx * 0.045 - dy * 0.008) * energyRef.current
          }
          f.vx *= 0.96
          f.vy = f.vy * 0.96 + 18 * 0.04
          f.x += f.vx * dt * boost
          f.y += f.vy * dt * boost
          if (f.y > size + 6) {
            f.y = -4
            f.x = Math.random() * size
          }
          if (f.y < -8) f.y = size + 4
          if (f.x < -8) f.x = size + 4
          if (f.x > size + 8) f.x = -4
        }
        ctx!.fillStyle = f.gold
          ? 'rgba(255, 224, 144, 0.9)'
          : 'rgba(255, 255, 255, 0.88)'
        ctx!.beginPath()
        ctx!.arc(f.x, f.y, f.r, 0, Math.PI * 2)
        ctx!.fill()
      }
    }

    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [])

  // Optional mobile phone shake support
  useEffect(() => {
    if (phase !== 'swirl') return
    function onMotion(e: DeviceMotionEvent) {
      const a = e.accelerationIncludingGravity
      if (!a) return
      const mag = Math.abs(a.x || 0) + Math.abs(a.y || 0) + Math.abs(a.z || 0)
      if (mag > 24) addSwirl(18)
    }
    window.addEventListener('devicemotion', onMotion)
    return () => window.removeEventListener('devicemotion', onMotion)
  }, [phase])

  function addSwirl(amount: number) {
    energyRef.current = Math.min(2.2, energyRef.current + amount * 0.05)
    const now = performance.now()
    if (soundRef.current && now - lastBellRef.current > 240) {
      lastBellRef.current = now
      sleighBells(Math.min(1, 0.4 + amount * 0.02))
    }
    setSwirl((prev) => {
      const next = Math.min(100, prev + amount)
      if (next >= 100 && prev < 100) {
        if (soundRef.current) magicSparkle()
        window.setTimeout(() => {
          setPhase((p) => (p === 'swirl' ? 'ready' : p))
        }, 380)
      }
      return next
    })
  }

  function handleDomeMove(e: React.PointerEvent<HTMLDivElement>) {
    if (phase !== 'swirl') return
    const prev = lastPtrRef.current
    const cur = { x: e.clientX, y: e.clientY }
    lastPtrRef.current = cur
    if (!prev) return
    const dist = Math.hypot(cur.x - prev.x, cur.y - prev.y)
    if (dist > 6) addSwirl(Math.min(14, dist * 0.22))
  }

  function ringLantern(idx: number) {
    setLit(idx)
    energyRef.current = 1.15
    buzz(14)
    if (soundRef.current) {
      const l = lanterns[idx]
      celesta(l.hz, 0.85, 0, 0.11)
      celesta(l.harmony, 0.72, 0.01, 0.045)
      sleighBells(0.4, 0.03)
    }
  }

  function playCarol() {
    clearTimers()
    if (soundRef.current) void activateAudio()
    setInput([])
    setMessage('')
    setPhase('playing')
    setLit(-1)
    setPlayStep(-1)
    melody.forEach((n, i) => {
      timersRef.current.push(
        window.setTimeout(() => {
          setPlayStep(i)
          ringLantern(n)
        }, 220 + i * 720),
      )
      timersRef.current.push(
        window.setTimeout(() => setLit(-1), 700 + i * 720),
      )
    })
    timersRef.current.push(
      window.setTimeout(() => {
        setPlayStep(-1)
        setPhase('repeat')
      }, 720 * melody.length + 220),
    )
  }

  function tapLantern(idx: number) {
    if (phase !== 'repeat') return
    clearTimers()
    if (soundRef.current) void activateAudio()
    ringLantern(idx)
    timersRef.current.push(window.setTimeout(() => setLit(-1), 320))
    if (melody[input.length] !== idx) {
      setInput([])
      setMisses((m) => m + 1)
      setPhase('ready')
      setMessage('Almost! Play the carol again, or tap Show order for a hint.')
      if (soundRef.current) tone(196, 0.2, 0, 'triangle')
      return
    }
    const next = [...input, idx]
    setInput(next)
    if (next.length === melody.length) {
      setPhase('won')
      setShowOrder(false)
      energyRef.current = 2.4
      buzz([30, 40, 30, 50, 90])
      if (soundRef.current) {
        timersRef.current.push(
          window.setTimeout(() => playJingleFlourish(), 240),
        )
      }
    }
  }

  async function continueNext() {
    setSaving(true)
    try {
      await onComplete(serverProof)
    } catch (e) {
      setMessage((e as Error).message)
      setSaving(false)
    }
  }

  return (
    <section className="ritual-card globe-ritual">
      <div className="ritual-head">
        <span className="ritual-badge">
          <Snowflake size={13} /> Step 2 of 3 · Magic Snow Globe
        </span>
        <h2>
          {phase === 'swirl'
            ? 'Swirl the Christmas snow globe'
            : 'Echo the 5 Christmas chimes'}
        </h2>
        <p aria-live="polite">
          {phase === 'swirl'
            ? 'Swirl your finger or mouse inside the glass dome (or shake your phone!) to wake the magic blizzard.'
            : phase === 'ready'
              ? 'Five holiday chime lanterns appeared! Tap Play Carol and remember the 5-note Christmas tune.'
              : phase === 'playing'
                ? 'Watch & listen to the 5 Christmas chimes…'
                : phase === 'repeat'
                  ? `Your turn! Tap the 5 chimes in order (${input.length} / 5).`
                  : 'Full Christmas carol unlocked! Ready to reveal your Secret Santa match.'}
        </p>
      </div>

      <div className="crystal-globe-wrap">
        <div
          className={
            'crystal-dome dome-five ' +
            (phase === 'swirl' ? 'is-swirlable ' : '') +
            (phase === 'won' ? 'is-won' : '')
          }
          onPointerMove={handleDomeMove}
          onPointerLeave={() => {
            lastPtrRef.current = null
          }}
        >
          {/* Cozy miniature winter village silhouette inside dome */}
          <svg className="dome-village" viewBox="0 0 270 270" aria-hidden="true">
            <path d="M0 202 Q70 182 135 194 T270 188 V270 H0 Z" fill="#e6f1ee" />
            <path d="M22 204 L44 156 L66 204 Z" fill="#174a38" />
            <path d="M204 206 L226 154 L248 206 Z" fill="#174a38" />
            <rect x="104" y="166" width="62" height="36" rx="3" fill="#9a2134" />
            <path d="M95 168 L135 136 L175 168 Z" fill="#fff4df" />
            <rect x="114" y="175" width="14" height="13" rx="2" fill="#ffdf8a" />
            <rect x="142" y="175" width="14" height="13" rx="2" fill="#ffdf8a" />
            <rect x="129" y="182" width="12" height="20" fill="#5e2420" />
          </svg>

          <canvas ref={canvasRef} className="dome-snow-canvas" aria-hidden="true" />

          {phase !== 'swirl' && (
            <div className="dome-lantern-arch">
              {lanterns.map(({ name, Icon, color }, idx) => (
                <button
                  key={name}
                  type="button"
                  className={
                    'dome-lantern ' + (lit === idx ? 'is-lit' : '')
                  }
                  style={{ '--lantern-color': color } as React.CSSProperties}
                  aria-label={`Chime ${name} lantern`}
                  disabled={phase !== 'repeat'}
                  onClick={() => tapLantern(idx)}
                >
                  <span className="lantern-orb">
                    <Icon size={18} />
                  </span>
                  <span className="lantern-label">{name}</span>
                </button>
              ))}
            </div>
          )}

          {phase === 'swirl' && (
            <div className="swirl-prompt-overlay" aria-hidden="true">
              <Sparkles size={18} />
              <span>Swirl here</span>
            </div>
          )}

          {phase === 'playing' && lit >= 0 && playStep >= 0 && (
            <div className="globe-note-callout" aria-live="polite">
              {playStep + 1}. {lanterns[lit].name}
            </div>
          )}

          {phase === 'won' && (
            <div className="globe-tag-win" aria-live="polite">
              ✦ Christmas Carol Unlocked ✦
            </div>
          )}
        </div>

        <div className="crystal-base">
          {phase === 'swirl' ? (
            <div className="swirl-meter-wrap">
              <div className="swirl-meter-track">
                <div
                  className="swirl-meter-fill"
                  style={{ width: swirl + '%' }}
                />
              </div>
              <button
                type="button"
                className="globe-shake-btn"
                onClick={() => addSwirl(36)}
              >
                <Snowflake size={15} /> Shake snow globe ({Math.round(swirl)}%)
              </button>
            </div>
          ) : (
            <div
              className="carol-beads"
              aria-label={`${input.length} of 5 notes matched`}
            >
              {melody.map((_, i) => (
                <span key={i} className={input.length > i ? 'filled' : ''} />
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="ritual-actions">
        {phase === 'won' ? (
          <button
            className="primary christmas-cta"
            disabled={saving}
            onClick={continueNext}
          >
            {saving ? 'Opening final step…' : 'Go Reveal Your Match'}{' '}
            <ArrowRight size={17} />
          </button>
        ) : phase !== 'swirl' ? (
          <>
            <button
              className={
                phase === 'repeat' ? 'secondary' : 'primary christmas-cta'
              }
              disabled={phase === 'playing'}
              onClick={playCarol}
            >
              <Play size={16} />{' '}
              {phase === 'playing'
                ? 'Playing carol…'
                : phase === 'repeat'
                  ? 'Replay carol'
                  : 'Play Christmas Carol'}
            </button>
            {(misses > 0 || phase === 'repeat') && (
              <button
                type="button"
                className="hint-link"
                onClick={() => setShowOrder((s) => !s)}
              >
                <Lightbulb size={15} />
                {showOrder ? 'Hide order' : 'Show order'}
              </button>
            )}
          </>
        ) : (
          <span className="ritual-counter">
            Swirl the dome or tap Shake to start the blizzard
          </span>
        )}
      </div>

      {showOrder && phase !== 'won' && phase !== 'swirl' && (
        <p className="globe-order-hint" aria-live="polite">
          Order: {melody.map((n) => lanterns[n].name).join(' → ')}
        </p>
      )}

      {message && (
        <p className="puzzle-status" role="status">
          {message}
        </p>
      )}
    </section>
  )
}
