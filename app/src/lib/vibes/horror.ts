import * as Tone from 'tone'
import type { HitPoint } from '../../types'

export function playHorror(hitPoints: HitPoint[], startTime: number): () => void {
  const masterVol = new Tone.Volume(-6).toDestination()
  const delay = new Tone.FeedbackDelay('8n', 0.3).connect(masterVol)

  // Eerie high strings for stabs
  const strings = new Tone.PolySynth(Tone.Synth, {
    oscillator: { type: 'triangle' },
    envelope: { attack: 0.001, decay: 0.08, sustain: 0, release: 0.8 },
  }).connect(delay)

  // Low drone for tension
  const drone = new Tone.Synth({
    oscillator: { type: 'sine' },
    envelope: { attack: 1, decay: 0, sustain: 1, release: 2 },
  }).connect(masterVol)

  const droneStart = startTime
  const lastHitTime = hitPoints.length > 0 ? hitPoints[hitPoints.length - 1].time : 3
  drone.triggerAttack('C2', droneStart)
  drone.triggerRelease(startTime + lastHitTime + 2.5)

  hitPoints.forEach((hit) => {
    const t = startTime + hit.time
    if (hit.magnitude > 0.6) {
      strings.triggerAttackRelease(['C5', 'Eb5', 'Gb5'], '16n', t)
    } else if (hit.magnitude > 0.3) {
      strings.triggerAttackRelease(['G4', 'Bb4'], '16n', t)
    } else {
      strings.triggerAttackRelease('E4', '16n', t)
    }
  })

  return () => {
    strings.dispose()
    drone.dispose()
    delay.dispose()
    masterVol.dispose()
  }
}
