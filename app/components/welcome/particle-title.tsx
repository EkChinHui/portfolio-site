import { useEffect, useRef } from 'react'
import { smoothstep } from '../dither/core'
import styles from './welcome.module.css'

type Dot = { x: number; y: number; seed: number }

// Sample the actual site font at a fixed resolution to bound the work on large displays.
function sample(title: string, family: string) {
  const mask = document.createElement('canvas')
  mask.width = 560
  mask.height = 130
  const ctx = mask.getContext('2d', { willReadFrequently: true })
  if (!ctx) return []
  ctx.font = '700 100px ' + family
  if ('letterSpacing' in ctx) ctx.letterSpacing = '-5px'
  const metrics = ctx.measureText(title)
  const scale = Math.min(1.15, 550 / metrics.width)
  ctx.translate(280, 65)
  ctx.scale(scale, scale)
  ctx.fillText(title, -metrics.width / 2, metrics.actualBoundingBoxAscent / 2)
  const pixels = ctx.getImageData(0, 0, 560, 130).data
  const dots: Dot[] = []
  for (let x = 0; x < 560; x += 2) {
    for (let y = 0; y < 130; y += 2) {
      if (pixels[(y * 560 + x) * 4 + 3] > 120) dots.push({ x: x - 280, y: y - 65, seed: Math.random() })
    }
  }
  return dots
}

export function ParticleTitle({ title, still }: { title: string; still: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const previous = useRef({ title: '', dots: [] as Dot[] })

  useEffect(() => {
    const el = canvas.current
    const ctx = el?.getContext('2d')
    if (!el || !ctx) return
    const { title: lastTitle, dots: from } = previous.current
    const dots = lastTitle === title ? from : sample(title, getComputedStyle(el).fontFamily)
    if (!dots.length) return
    previous.current = { title, dots }
    el.dataset.ready = 'true'
    let frame = 0
    let pointerX = Infinity
    let pointerY = Infinity
    let width = 0
    let height = 0
    const start = performance.now()
    let lastFrame = -Infinity
    const draw = (time: number) => {
      if (!still) frame = requestAnimationFrame(draw)
      if (time - lastFrame < 1000 / 32) return
      lastFrame = time
      const t = still || dots === from ? 1 : Math.min(1, (time - start) / 950)
      const unit = Math.min(width / 645, height / 190)
      ctx.clearRect(0, 0, width, height)
      ctx.save()
      ctx.translate(width / 2, height / 2)
      ctx.scale(unit, unit)
      for (let i = 0; i < dots.length; i++) {
        const dot = dots[i]
        const seed = dot.seed
        const old = from[Math.floor(i * from.length / dots.length)]
        const p = smoothstep(t * 1.4 - seed * 0.4)
        const spread = old ? 4 * p * (1 - p) : 1 - p
        let x = dot.x + ((old?.x ?? dot.x) - dot.x) * (1 - p) + spread * 85 * Math.sin(seed * 457)
        let y = dot.y + ((old?.y ?? dot.y) - dot.y) * (1 - p) + spread * 67 * Math.cos(seed * 125)
        if (!still) {
          const dx = x - pointerX
          const dy = y - pointerY
          const distance = Math.sqrt(dx * dx + dy * dy)
          if (distance < 45) {
            const force = (1 - distance / 45) ** 2 * (1 + seed * 4)
            x += dx * force
            y += dy * force
          }
          y += Math.sin(time / 700 + seed * 60) * 0.65
        }
        ctx.fillStyle = seed < 0.23 ? '#ff9a46' : seed < 0.46 ? '#ffca89' : '#fff3d8'
        ctx.globalAlpha = (old ? 1 : p) * (0.85 + seed * 0.15)
        const size = 1.5 + seed * 0.55
        ctx.fillRect(x - size / 2, y - size / 2, size, size)
      }
      ctx.restore()
    }
    const resize = new ResizeObserver(() => {
      width = el.clientWidth
      height = el.clientHeight
      const ratio = Math.min(devicePixelRatio, 2)
      el.width = width * ratio
      el.height = height * ratio
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
      cancelAnimationFrame(frame)
      lastFrame = -Infinity
      draw(performance.now())
    })
    resize.observe(el)
    const move = (e: PointerEvent) => {
      const rect = el.getBoundingClientRect()
      const unit = Math.min(width / 645, height / 190)
      pointerX = (e.clientX - rect.left - width / 2) / unit
      pointerY = (e.clientY - rect.top - height / 2) / unit
    }
    const reset = () => { pointerX = Infinity }
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerleave', reset)
    return () => {
      resize.disconnect()
      cancelAnimationFrame(frame)
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerleave', reset)
    }
  }, [title, still])

  return (
    <h2 className={styles.title}>
      <canvas ref={canvas} aria-hidden="true" />
      <span>{title}</span>
    </h2>
  )
}
