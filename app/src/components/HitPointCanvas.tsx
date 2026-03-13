import { useEffect, useRef } from 'react'
import type { HitPoint } from '../types'

interface Flash {
  x: number
  y: number
  age: number   // 0 → 1
  mag: number
}

interface Props {
  hitPoints: HitPoint[]
  videoRef: React.RefObject<HTMLVideoElement | null>
}

export function HitPointCanvas({ hitPoints, videoRef }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const video = videoRef.current
    if (!canvas || !video) return

    const ctx = canvas.getContext('2d')!
    const fired = new Set<number>()
    const flashes: Flash[] = []
    let rafId: number

    function tick() {
      if (!canvas || !video) return

      // Keep canvas sized to the video's rendered size
      if (canvas.width !== video.offsetWidth || canvas.height !== video.offsetHeight) {
        canvas.width = video.offsetWidth
        canvas.height = video.offsetHeight
      }

      ctx.clearRect(0, 0, canvas.width, canvas.height)

      const now = video.currentTime

      // Detect newly passed hit points
      hitPoints.forEach((hit, i) => {
        if (!fired.has(i) && now >= hit.time && now < hit.time + 0.15) {
          fired.add(i)
          flashes.push({
            x: 0.2 * canvas!.width + Math.random() * canvas!.width * 0.6,
            y: 0.2 * canvas!.height + Math.random() * canvas!.height * 0.6,
            age: 0,
            mag: hit.magnitude,
          })
        }
      })

      // Draw and age flashes
      for (let i = flashes.length - 1; i >= 0; i--) {
        const f = flashes[i]
        const alpha = Math.max(0, 1 - f.age * 2.5)
        const radius = (16 + f.mag * 44) * (1 + f.age * 1.5)

        ctx.beginPath()
        ctx.arc(f.x, f.y, radius, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(255, 210, 60, ${alpha * 0.55})`
        ctx.fill()

        // Ring
        ctx.beginPath()
        ctx.arc(f.x, f.y, radius * 1.3, 0, Math.PI * 2)
        ctx.strokeStyle = `rgba(255, 255, 255, ${alpha * 0.3})`
        ctx.lineWidth = 2
        ctx.stroke()

        f.age += 0.04
        if (f.age >= 1) flashes.splice(i, 1)
      }

      rafId = requestAnimationFrame(tick)
    }

    rafId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafId)
  }, [hitPoints, videoRef])

  return (
    <canvas
      ref={canvasRef}
      style={{ position: 'absolute', top: 0, left: 0, pointerEvents: 'none' }}
    />
  )
}
