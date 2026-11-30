let ctx: AudioContext | undefined
let output: GainNode | undefined
let reverbSend: GainNode | undefined
let noiseBuffer: AudioBuffer | undefined
let wakingAt = -Infinity

function ready() {
  return (
    !!ctx &&
    !!output &&
    !!output.gain.value &&
    (ctx.state === 'running' || performance.now() - wakingAt <= 300)
  )
}

function getNoiseBuffer() {
  if (!ctx) return null
  if (!noiseBuffer) {
    const len = Math.floor(ctx.sampleRate * 0.6)
    noiseBuffer = ctx.createBuffer(1, len, ctx.sampleRate)
    const data = noiseBuffer.getChannelData(0)
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1
  }
  return noiseBuffer
}

function createHallImpulse(audioCtx: AudioContext) {
  const rate = audioCtx.sampleRate
  const length = Math.floor(rate * 1.45)
  const impulse = audioCtx.createBuffer(2, length, rate)
  for (let ch = 0; ch < 2; ch++) {
    const data = impulse.getChannelData(ch)
    for (let i = 0; i < length; i++) {
      const decay = Math.pow(1 - i / length, 2.7)
      data[i] = (Math.random() * 2 - 1) * decay
    }
  }
  return impulse
}

function routeToMaster(node: AudioNode, wet = true) {
  if (!output) return
  node.connect(output)
  if (wet && reverbSend) node.connect(reverbSend)
}

export function tone(
  freq: number,
  duration = 0.15,
  at = 0,
  wave: OscillatorType = 'sine',
) {
  if (!ready() || !ctx || !output) return
  const osc = ctx.createOscillator(),
    vol = ctx.createGain(),
    start = ctx.currentTime + at
  osc.type = wave
  osc.frequency.setValueAtTime(freq, start)
  vol.gain.setValueAtTime(0.0001, start)
  vol.gain.exponentialRampToValueAtTime(0.08, start + 0.015)
  vol.gain.exponentialRampToValueAtTime(0.0001, start + duration)
  osc.connect(vol)
  routeToMaster(vol, false)
  osc.start(start)
  osc.stop(start + duration + 0.02)
}

/** Lush orchestral celesta / crystal music-box bell with warm hall reverb. */
export function celesta(freq: number, duration = 0.85, at = 0, level = 0.1) {
  if (!ready() || !ctx || !output) return
  const start = ctx.currentTime + at

  // 1. Warm pure fundamental
  const o1 = ctx.createOscillator(),
    g1 = ctx.createGain()
  o1.type = 'sine'
  o1.frequency.setValueAtTime(freq, start)
  g1.gain.setValueAtTime(0.0001, start)
  g1.gain.exponentialRampToValueAtTime(level, start + 0.006)
  g1.gain.exponentialRampToValueAtTime(level * 0.34, start + duration * 0.32)
  g1.gain.exponentialRampToValueAtTime(0.0001, start + duration)
  o1.connect(g1)
  routeToMaster(g1, true)
  o1.start(start)
  o1.stop(start + duration + 0.04)

  // 2. Shimmering celesta octave overtone (slight detune for warmth)
  const o2 = ctx.createOscillator(),
    g2 = ctx.createGain()
  o2.type = 'triangle'
  o2.frequency.setValueAtTime(freq * 2.003, start)
  g2.gain.setValueAtTime(0.0001, start)
  g2.gain.exponentialRampToValueAtTime(level * 0.32, start + 0.005)
  g2.gain.exponentialRampToValueAtTime(0.0001, start + duration * 0.45)
  o2.connect(g2)
  routeToMaster(g2, true)
  o2.start(start)
  o2.stop(start + duration * 0.48)

  // 3. Glassy mallet transient ping (4x partial, ultra-short bell strike)
  const o3 = ctx.createOscillator(),
    g3 = ctx.createGain()
  o3.type = 'sine'
  o3.frequency.setValueAtTime(freq * 4.01, start)
  g3.gain.setValueAtTime(0.0001, start)
  g3.gain.exponentialRampToValueAtTime(level * 0.14, start + 0.003)
  g3.gain.exponentialRampToValueAtTime(0.0001, start + 0.11)
  o3.connect(g3)
  routeToMaster(g3, true)
  o3.start(start)
  o3.stop(start + 0.13)
}

/** Warm muted harp/pad chord voice for festive accompaniment. */
function warmPad(freq: number, duration: number, at: number, level = 0.045) {
  if (!ready() || !ctx || !output) return
  const start = ctx.currentTime + at
  const osc = ctx.createOscillator()
  const filter = ctx.createBiquadFilter()
  const gain = ctx.createGain()
  osc.type = 'triangle'
  osc.frequency.setValueAtTime(freq, start)
  filter.type = 'lowpass'
  filter.frequency.setValueAtTime(1100, start)
  gain.gain.setValueAtTime(0.0001, start)
  gain.gain.exponentialRampToValueAtTime(level, start + 0.04)
  gain.gain.exponentialRampToValueAtTime(level * 0.5, start + duration * 0.5)
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration)
  osc.connect(filter)
  filter.connect(gain)
  routeToMaster(gain, true)
  osc.start(start)
  osc.stop(start + duration + 0.04)
}

/** Realistic brass sleigh bells: double metallic jingle shake with shimmering bell partials. */
export function sleighBells(intensity = 0.75, at = 0) {
  if (!ready() || !ctx || !output) return
  const buf = getNoiseBuffer()
  if (!buf) return
  const base = ctx.currentTime + at
  const clamped = Math.max(0.2, Math.min(1, intensity))

  // Two quick shakes ("jingle-jingle") spaced 55ms apart
  const shakes = clamped > 0.6 ? [0, 0.06] : [0]
  const partials = [2637, 3136, 3729, 4435, 5274, 6272, 7458]

  for (const offset of shakes) {
    const t0 = base + offset
    const scale = offset === 0 ? clamped : clamped * 0.65

    // Crisp metallic brass shimmer noise (high-pass above 6kHz so it's sparkly, never hissy)
    const src = ctx.createBufferSource()
    src.buffer = buf
    const hp = ctx.createBiquadFilter()
    hp.type = 'highpass'
    hp.frequency.setValueAtTime(6200, t0)
    const bp = ctx.createBiquadFilter()
    bp.type = 'bandpass'
    bp.frequency.setValueAtTime(7600, t0)
    bp.Q.setValueAtTime(1.8, t0)
    const ng = ctx.createGain()
    ng.gain.setValueAtTime(0.0001, t0)
    ng.gain.exponentialRampToValueAtTime(0.055 * scale, t0 + 0.01)
    ng.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.14)
    src.connect(hp)
    hp.connect(bp)
    bp.connect(ng)
    routeToMaster(ng, true)
    src.start(t0, Math.random() * 0.25, 0.16)

    // Tiny individual brass pellet-bell rings staggered by a few ms
    partials.forEach((f, i) => {
      if (!ctx) return
      const st = t0 + i * 0.006
      const o = ctx.createOscillator(),
        g = ctx.createGain()
      o.type = 'sine'
      o.frequency.setValueAtTime(f + (Math.random() - 0.5) * 65, st)
      g.gain.setValueAtTime(0.0001, st)
      g.gain.exponentialRampToValueAtTime(0.014 * scale, st + 0.005)
      g.gain.exponentialRampToValueAtTime(0.0001, st + 0.15 + (i % 3) * 0.04)
      o.connect(g)
      routeToMaster(g, true)
      o.start(st)
      o.stop(st + 0.26)
    })
  }
}

/** Tactile wrapping-paper crinkle / rip sound. */
export function paperCrinkle(intensity = 0.7) {
  if (!ready() || !ctx || !output) return
  const buf = getNoiseBuffer()
  if (!buf) return
  const start = ctx.currentTime
  const src = ctx.createBufferSource()
  src.buffer = buf
  src.playbackRate.setValueAtTime(0.9 + Math.random() * 0.45, start)
  const hp = ctx.createBiquadFilter()
  hp.type = 'bandpass'
  hp.frequency.setValueAtTime(2200 + Math.random() * 1400, start)
  hp.Q.setValueAtTime(1.4, start)
  const g = ctx.createGain()
  g.gain.setValueAtTime(0.0001, start)
  g.gain.exponentialRampToValueAtTime(0.09 * intensity, start + 0.012)
  g.gain.exponentialRampToValueAtTime(0.0001, start + 0.11)
  src.connect(hp)
  hp.connect(g)
  routeToMaster(g, false)
  src.start(start, Math.random() * 0.3, 0.13)
}

/** Ascending Christmas magic celesta sparkle arpeggio. */
export function magicSparkle(at = 0) {
  const notes = [523.25, 659.25, 783.99, 987.77, 1046.5, 1318.5]
  notes.forEach((hz, i) => celesta(hz, 0.8, at + i * 0.065, 0.075))
  sleighBells(0.65, at + 0.1)
}

/** Full, iconic harmonized "Jingle Bells, Jingle Bells, Jingle All the Way!" with sleigh bells & warm bass! */
export function playJingleFlourish() {
  if (!ready()) return
  const beat = 0.21 // crisp joyful holiday tempo (~142 BPM half-time)
  // [freq, durationInBeats, startBeat]
  const melody: [number, number, number][] = [
    // "Jin-gle bells!"
    [659.25, 0.9, 0],
    [659.25, 0.9, 1],
    [659.25, 1.85, 2],
    // "Jin-gle bells!"
    [659.25, 0.9, 4],
    [659.25, 0.9, 5],
    [659.25, 1.85, 6],
    // "Jin-gle all the way!"
    [659.25, 0.95, 8],
    [783.99, 0.95, 9],
    [523.25, 1.35, 10],
    [587.33, 0.6, 11.4],
    [659.25, 3.4, 12],
  ]

  melody.forEach(([hz, durBeats, b]) => {
    const t = b * beat
    const dur = Math.max(0.28, durBeats * beat * 1.25)
    celesta(hz, dur, t, 0.095)
    // Add sweet upper sparkle on held chorus notes
    if (durBeats >= 1.8) {
      celesta(hz * 2, dur * 0.75, t + 0.015, 0.028)
    }
  })

  // Warm C-major music-box accompaniment chords on downbeats
  const chords: [number[], number, number][] = [
    [[261.63, 329.63, 392.0], 0, 3.6],
    [[261.63, 329.63, 392.0], 4, 3.6],
    [[261.63, 329.63, 392.0], 8, 2.2],
    [[196.0, 293.66, 392.0], 11.0, 1.1],
    [[261.63, 329.63, 392.0, 523.25], 12, 3.8],
  ]
  chords.forEach(([notes, b, durBeats]) => {
    notes.forEach((hz, i) =>
      warmPad(hz, durBeats * beat, b * beat + i * 0.018, 0.036),
    )
  })

  // Rhythmic brass sleigh bells shaking across every bar!
  ;[0, 2, 4, 6, 8, 10, 12, 13.5].forEach((b, idx) => {
    sleighBells(idx === 6 ? 1.0 : 0.72, b * beat)
  })
}

/** Joyous polyphonic Christmas Eve reveal fanfare with lush harp cascade & sleigh bells. */
export function playChristmasFanfare() {
  if (!ready()) return
  // Warm major 9th festive harp/celesta cascade
  const cascade = [261.63, 329.63, 392.0, 523.25, 659.25, 783.99, 987.77, 1046.5]
  cascade.forEach((hz, i) =>
    celesta(hz, i >= 5 ? 1.45 : 0.95, i * 0.07, i >= 4 ? 0.088 : 0.06),
  )
  // Lush bass foundation
  ;[130.81, 196.0, 261.63].forEach((hz, i) =>
    warmPad(hz, 2.1, i * 0.03, 0.048),
  )
  // Triumphant holiday chime cadence (G5 -> A5 -> B5 -> C6!)
  celesta(783.99, 0.65, 0.55, 0.095)
  celesta(880.0, 0.65, 0.73, 0.095)
  celesta(987.77, 0.75, 0.91, 0.1)
  celesta(1046.5, 1.8, 1.1, 0.115)
  celesta(1318.5, 1.6, 1.12, 0.05)
  sleighBells(0.9, 0.05)
  sleighBells(0.8, 0.55)
  sleighBells(1.0, 1.1)
}

export async function activateAudio() {
  if (!ctx) {
    ctx = new AudioContext()
    output = ctx.createGain()
    output.connect(ctx.destination)

    // Build a warm lush hall reverb bus once
    const convolver = ctx.createConvolver()
    convolver.buffer = createHallImpulse(ctx)
    const lp = ctx.createBiquadFilter()
    lp.type = 'lowpass'
    lp.frequency.setValueAtTime(3600, ctx.currentTime)
    reverbSend = ctx.createGain()
    reverbSend.gain.value = 0.34
    reverbSend.connect(convolver)
    convolver.connect(lp)
    lp.connect(output)
  }
  output!.gain.value = 1
  if (ctx.state !== 'running') {
    wakingAt = performance.now()
    await ctx.resume()
  }
}

export function muteAudio() {
  if (output) output.gain.value = 0
}
