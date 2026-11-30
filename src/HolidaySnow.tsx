import { useEffect, useRef } from 'react'

export default function HolidaySnow({
  density = 56,
  embers = true,
}: {
  density?: number
  embers?: boolean
}) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    if (media.matches) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let width = 0,
      height = 0,
      raf = 0,
      last = 0

    interface Particle {
      x: number
      y: number
      r: number
      vy: number
      vx: number
      alpha: number
      kind: 'snow' | 'gold' | 'ember'
      phase: number
    }

    let items: Particle[] = []

    function init() {
      const count = Math.min(
        density,
        Math.max(26, Math.floor((width * height) / 17000)),
      )
      items = Array.from({ length: count }, (_, i) => {
        const isEmber = embers && i % 8 === 0
        const isGold = !isEmber && i % 5 === 0
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          r: isEmber ? 1.8 + Math.random() * 1.6 : isGold ? 2.1 : 1 + Math.random() * 2,
          vy: isEmber ? -(18 + Math.random() * 22) : 14 + Math.random() * 26,
          vx: (Math.random() - 0.5) * 14,
          alpha: isEmber ? 0.4 + Math.random() * 0.45 : 0.28 + Math.random() * 0.56,
          kind: isEmber ? 'ember' : isGold ? 'gold' : 'snow',
          phase: Math.random() * Math.PI * 2,
        }
      })
    }

    function resize() {
      const parent = canvas!.parentElement
      if (!parent) return
      const rect = parent.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      width = rect.width
      height = rect.height
      canvas!.width = Math.max(1, Math.floor(width * dpr))
      canvas!.height = Math.max(1, Math.floor(height * dpr))
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0)
      init()
    }

    function frame(now: number) {
      raf = requestAnimationFrame(frame)
      if (document.hidden) return
      if (!last) last = now
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      ctx!.clearRect(0, 0, width, height)
      const t = now * 0.001
      for (const p of items) {
        p.y += p.vy * dt
        p.x += (p.vx + Math.sin(t * 0.95 + p.phase) * 11) * dt
        if (p.kind === 'ember') {
          if (p.y < -10) {
            p.y = height + 10
            p.x = Math.random() * width
          }
        } else if (p.y > height + 10) {
          p.y = -10
          p.x = Math.random() * width
        }
        if (p.x < -10) p.x = width + 10
        if (p.x > width + 10) p.x = -10

        const pulse = 0.65 + 0.35 * Math.sin(t * 3 + p.phase)
        if (p.kind === 'ember') {
          ctx!.fillStyle = `rgba(255, 178, 86, ${(p.alpha * pulse).toFixed(2)})`
        } else if (p.kind === 'gold') {
          ctx!.fillStyle = `rgba(255, 224, 146, ${(p.alpha * pulse).toFixed(2)})`
        } else {
          ctx!.fillStyle = `rgba(250, 253, 255, ${(p.alpha * 0.85).toFixed(2)})`
        }
        ctx!.beginPath()
        ctx!.arc(p.x, p.y, p.r, 0, Math.PI * 2)
        ctx!.fill()
      }
    }

    const observer = new ResizeObserver(resize)
    if (canvas.parentElement) observer.observe(canvas.parentElement)
    resize()
    raf = requestAnimationFrame(frame)
    return () => {
      cancelAnimationFrame(raf)
      observer.disconnect()
    }
  }, [density, embers])

  return <canvas className="holiday-snow" ref={ref} aria-hidden="true" />
}
