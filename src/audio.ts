let ctx: AudioContext | undefined
let output: GainNode | undefined
let wakingAt = -Infinity
export function tone(
  freq: number,
  duration = 0.15,
  at = 0,
  wave: OscillatorType = 'sine',
) {
  if (
    !ctx ||
    !output ||
    !output.gain.value ||
    (ctx.state !== 'running' && performance.now() - wakingAt > 300)
  )
    return
  const osc = ctx.createOscillator(),
    vol = ctx.createGain(),
    start = ctx.currentTime + at
  osc.type = wave
  osc.frequency.setValueAtTime(freq, start)
  vol.gain.setValueAtTime(0.0001, start)
  vol.gain.exponentialRampToValueAtTime(0.085, start + 0.015)
  vol.gain.exponentialRampToValueAtTime(0.0001, start + duration)
  osc.connect(vol)
  vol.connect(output)
  osc.start(start)
  osc.stop(start + duration)
}

export async function activateAudio() {
  if (!ctx) {
    ctx = new AudioContext()
    output = ctx.createGain()
    output.connect(ctx.destination)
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
