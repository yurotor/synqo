import type { HitPoint, VibeId } from '../../types'
import { playEpic } from './epic'
import { playHorror } from './horror'
import { playHeist } from './heist'

export function playVibe(
  vibe: VibeId,
  hitPoints: HitPoint[],
  startTime: number,
): () => void {
  switch (vibe) {
    case 'epic':   return playEpic(hitPoints, startTime)
    case 'horror': return playHorror(hitPoints, startTime)
    case 'heist':  return playHeist(hitPoints, startTime)
  }
}
