import type { HitPoint, VibeId } from '../types'

export interface VideoProfile {
  bpm: number          // dominant movement tempo
  density: number      // hits per second (0–5+)
  avgMagnitude: number // 0–1
  irregularity: number // std-dev of inter-hit intervals, normalized
}

export function profileVideo(hitPoints: HitPoint[]): VideoProfile {
  if (hitPoints.length < 2) {
    return { bpm: 60, density: 0, avgMagnitude: 0.3, irregularity: 0.5 }
  }

  const duration = hitPoints[hitPoints.length - 1].time - hitPoints[0].time
  const density = hitPoints.length / Math.max(duration, 1)
  const avgMagnitude = hitPoints.reduce((s, h) => s + h.magnitude, 0) / hitPoints.length

  const intervals = hitPoints.slice(1).map((h, i) => h.time - hitPoints[i].time)
  const avgInterval = intervals.reduce((a, b) => a + b, 0) / intervals.length
  const bpm = Math.round(60 / avgInterval)
  const variance = intervals.reduce((s, v) => s + (v - avgInterval) ** 2, 0) / intervals.length
  const irregularity = Math.min(1, Math.sqrt(variance) / avgInterval)

  return { bpm, density, avgMagnitude, irregularity }
}

export function autoSelectVibe(profile: VideoProfile): { vibe: VibeId; reason: string } {
  const { bpm, density, avgMagnitude, irregularity } = profile

  // Horror: slow + sparse + irregular (creepy)
  if (bpm < 80 && density < 1.2 && irregularity > 0.5) {
    return { vibe: 'horror', reason: 'slow, unpredictable movements' }
  }

  // Heist: moderate tempo, deliberate, medium magnitude
  if (bpm < 130 && irregularity < 0.6 && avgMagnitude < 0.65) {
    return { vibe: 'heist', reason: 'deliberate, sneaky movements' }
  }

  // Epic: high energy, big movements
  if (avgMagnitude > 0.5 || bpm > 130 || density > 2) {
    return { vibe: 'epic', reason: 'high-energy movements' }
  }

  // Fallback: heist (works for most cat videos)
  return { vibe: 'heist', reason: 'cool and collected' }
}
