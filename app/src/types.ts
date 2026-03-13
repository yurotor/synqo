export interface HitPoint {
  time: number      // seconds from video start
  magnitude: number // 0–1, normalized movement intensity
}

export type VibeId = 'epic' | 'horror' | 'heist'

export interface Vibe {
  id: VibeId
  name: string
  emoji: string
  tagline: string
}
