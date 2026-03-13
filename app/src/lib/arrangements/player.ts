import Soundfont from 'soundfont-player'
import type { HitPoint, VibeId } from '../../types'
import type { Arrangement } from './types'
import { heistArrangement } from './heist'
import { epicArrangement } from './epic'
import { horrorArrangement } from './horror'

const ARRANGEMENTS: Record<VibeId, Arrangement> = {
  heist:  heistArrangement,
  epic:   epicArrangement,
  horror: horrorArrangement,
}

const BASS_INSTRUMENT: Record<VibeId, string> = {
  heist:  'pizzicato_strings',
  epic:   'cello',
  horror: 'cello',
}

const MELODY_INSTRUMENT: Record<VibeId, string> = {
  heist:  'acoustic_grand_piano',
  epic:   'french_horn',
  horror: 'violin',
}

// Cache loaded instruments so they don't reload between plays
const instrumentCache = new Map<string, Soundfont.Player>()

async function loadInstrument(ctx: AudioContext, name: string): Promise<Soundfont.Player> {
  const cached = instrumentCache.get(name)
  if (cached) return cached
  const player = await Soundfont.instrument(ctx, name as Parameters<typeof Soundfont.instrument>[1])
  instrumentCache.set(name, player)
  return player
}

export interface PlayResult {
  stop: () => void
}

export async function playArrangement(
  vibe: VibeId,
  hitPoints: HitPoint[],
  startTime: number, // AudioContext time
  videoBpm: number,
  audioCtx: AudioContext,
): Promise<PlayResult> {
  const arrangement = ARRANGEMENTS[vibe]
  const [bass, melody] = await Promise.all([
    loadInstrument(audioCtx, BASS_INSTRUMENT[vibe]),
    loadInstrument(audioCtx, MELODY_INSTRUMENT[vibe]),
  ])

  // Scale beats to real time based on video's detected tempo
  // Clamp tempo to ±50% of reference to avoid absurd speeds
  const clampedBpm = Math.max(
    arrangement.referenceBpm * 0.5,
    Math.min(arrangement.referenceBpm * 1.5, videoBpm),
  )
  const beatDuration = 60 / clampedBpm // seconds per beat

  // Loop the arrangement to cover the full video duration
  const videoDuration = hitPoints.length > 0
    ? hitPoints[hitPoints.length - 1].time + 3
    : 10
  const phraseDuration = arrangement.durationBeats * beatDuration
  const numLoops = Math.ceil(videoDuration / phraseDuration) + 1

  const nodes: ReturnType<Soundfont.Player['play']>[] = []

  for (let loop = 0; loop < numLoops; loop++) {
    const loopOffset = startTime + loop * phraseDuration

    // Schedule bass notes
    for (const n of arrangement.bassNotes) {
      const t = loopOffset + n.beat * beatDuration
      if (t > startTime + videoDuration + 1) continue
      const node = bass.play(n.note, t, { duration: n.duration * beatDuration, gain: (n.gain ?? 0.8) * 0.9 })
      if (node) nodes.push(node)
    }

    // Schedule melody notes
    for (const n of arrangement.melodyNotes) {
      const t = loopOffset + n.beat * beatDuration
      if (t > startTime + videoDuration + 1) continue
      const node = melody.play(n.note, t, { duration: n.duration * beatDuration, gain: n.gain ?? 0.9 })
      if (node) nodes.push(node)
    }
  }

  // Map each hit point to the nearest accent beat and fire an accent note
  const accentInstrument = vibe === 'heist' ? bass : melody
  for (const hit of hitPoints) {
    if (hit.magnitude < 0.2) continue

    // Find which loop and beat this falls in
    const videoTime = hit.time
    const loopIdx = Math.floor(videoTime / phraseDuration)
    const beatInLoop = (videoTime - loopIdx * phraseDuration) / beatDuration

    // Nearest accent beat
    const nearest = arrangement.accentBeats.reduce((best, b) =>
      Math.abs(b - beatInLoop) < Math.abs(best - beatInLoop) ? b : best,
    )
    // Only play if within 0.4 beats of the hit
    if (Math.abs(nearest - beatInLoop) > 0.4) continue

    const gain = 0.5 + hit.magnitude * 0.6
    const accentNote = vibe === 'heist' ? 'C3' : vibe === 'epic' ? 'D5' : 'G5'
    const node = accentInstrument.play(accentNote, startTime + videoTime, {
      duration: 0.15,
      gain,
    })
    if (node) nodes.push(node)
  }

  return {
    stop: () => {
      nodes.forEach((n) => {
        try { n.stop(0) } catch { /* ignore */ }
      })
    },
  }
}
