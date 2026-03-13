import type { HitPoint } from '../types'

function seekTo(video: HTMLVideoElement, time: number): Promise<void> {
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => reject(new Error('seek timeout')), 8000)
    const onSeeked = () => {
      clearTimeout(timeout)
      video.removeEventListener('seeked', onSeeked)
      resolve()
    }
    video.addEventListener('seeked', onSeeked)
    video.currentTime = time
  })
}

export async function detectMovement(
  video: HTMLVideoElement,
  onProgress?: (pct: number) => void,
  fps = 5,
): Promise<HitPoint[]> {
  const wasPlaying = !video.paused
  video.pause()

  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!
  canvas.width = 160
  canvas.height = 90

  const duration = video.duration
  const frameCount = Math.floor(duration * fps)
  const rawPoints: HitPoint[] = []
  let prevData: Uint8ClampedArray | null = null

  for (let i = 0; i < frameCount; i++) {
    const time = (i / fps)
    try {
      await seekTo(video, time)
    } catch {
      break
    }

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
    const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height)

    if (prevData) {
      let diff = 0
      for (let j = 0; j < data.length; j += 4) {
        diff += Math.abs(data[j]     - prevData[j])
        diff += Math.abs(data[j + 1] - prevData[j + 1])
        diff += Math.abs(data[j + 2] - prevData[j + 2])
      }
      rawPoints.push({ time, magnitude: diff })
    }

    prevData = data.slice() as unknown as Uint8ClampedArray
    onProgress?.(((i + 1) / frameCount) * 100)
  }

  if (wasPlaying) video.play()
  if (rawPoints.length === 0) return []

  const maxMag = Math.max(...rawPoints.map(h => h.magnitude))
  if (maxMag === 0) return []
  rawPoints.forEach(h => (h.magnitude /= maxMag))

  return extractPeaks(rawPoints, 0.15, 2 / fps)
}

function extractPeaks(points: HitPoint[], threshold: number, minSpacing: number): HitPoint[] {
  const peaks: HitPoint[] = []
  let lastPeakTime = -Infinity

  for (let i = 1; i < points.length - 1; i++) {
    const p = points[i]
    const isPeak =
      p.magnitude >= threshold &&
      p.magnitude >= points[i - 1].magnitude &&
      p.magnitude >= points[i + 1].magnitude &&
      p.time - lastPeakTime >= minSpacing

    if (isPeak) {
      peaks.push({ ...p })
      lastPeakTime = p.time
    }
  }

  return peaks
}
