import { useEffect, useRef } from 'react'

export default function StardustTrail() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    interface Spark {
      x: number
      y: number
      vx: number
      vy: number
      size: number
      life: number
      gold: boolean
    }
    const sparks: Spark[] = []
    let lastSpawn = 0,
      raf = 0,
      last = 0

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      canvas!.width = Math.floor(window.innerWidth * dpr)
      canvas!.height = Math.floor(window.innerHeight * dpr)
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    function onMove(e: PointerEvent) {
      const now = performance.now()
      if (now - lastSpawn < 32) return
      lastSpawn = now
      for (let i = 0; i < 2; i++) {
        sparks.push({
          x: e.clientX + (Math.random() - 0.5) * 8,
          y: e.clientY + (Math.random() - 0.5) * 8,
          vx: (Math.random() - 0.5) * 26,
          vy: 14 + Math.random() * 24,
          size: 3 + Math.random() * 3.5,
          life: 1,
          gold: Math.random() > 0.35,
        })
      }
      if (sparks.length > 65) sparks.splice(0, sparks.length - 65)
    }

    function frame(now: number) {
      raf = requestAnimationFrame(frame)
      if (document.hidden) return
      if (!last) last = now
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      ctx!.clearRect(0, 0, window.innerWidth, window.innerHeight)
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i]
        s.x += s.vx * dt
        s.y += s.vy * dt
        s.life -= dt * 1.55
        if (s.life <= 0) {
          sparks.splice(i, 1)
          continue
        }
        ctx!.save()
        ctx!.globalAlpha = s.life * 0.85
        ctx!.translate(s.x, s.y)
        ctx!.fillStyle = s.gold ? '#ffe29a' : '#ffffff'
        const r = s.size * s.life
        ctx!.beginPath()
        ctx!.moveTo(0, -r)
        ctx!.quadraticCurveTo(0, 0, r, 0)
        ctx!.quadraticCurveTo(0, 0, 0, r)
        ctx!.quadraticCurveTo(0, 0, -r, 0)
        ctx!.quadraticCurveTo(0, 0, 0, -r)
        ctx!.fill()
        ctx!.restore()
      }
    }

    resize()
    window.addEventListener('resize', resize)
    window.addEventListener('pointermove', onMove, { passive: true })
    raf = requestAnimationFrame(frame)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onMove)
    }
  }, [])

  return <canvas className="stardust-trail" ref={ref} aria-hidden="true" />
}
