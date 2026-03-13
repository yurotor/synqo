import * as Tone from 'tone'
import type { HitPoint } from '../../types'

const PIZZ_NOTES = ['C2', 'G2', 'Eb3', 'F3', 'Ab3', 'C3', 'Bb2', 'F2']

export function playHeist(hitPoints: HitPoint[], startTime: number): () => void {
  const masterVol = new Tone.Volume(-4).toDestination()

  const pizz = new Tone.PluckSynth({
    attackNoise: 0.15,
    dampening: 2200,
    resonance: 0.96,
  }).connect(masterVol)

  const snareFilter = new Tone.Filter(800, 'bandpass').connect(masterVol)
  const snare = new Tone.NoiseSynth({
    noise: { type: 'white' },
    envelope: { attack: 0.001, decay: 0.12, sustain: 0, release: 0.04 },
  }).connect(snareFilter)

  // Subtle walking bass line under the whole thing
  const bassVol = new Tone.Volume(-12).connect(masterVol)
  const bass = new Tone.Synth({
    oscillator: { type: 'triangle' },
    envelope: { attack: 0.01, decay: 0.3, sustain: 0, release: 0.1 },
  }).connect(bassVol)

  const lastHitTime = hitPoints.length > 0 ? hitPoints[hitPoints.length - 1].time : 0
  const duration = lastHitTime + 2

  // Walking bass: quarter notes throughout
  const bassNotes = ['C2', 'E2', 'G2', 'Bb2', 'C3', 'A2', 'F2', 'G2']
  for (let i = 0; i < Math.ceil(duration * 2); i++) {
    const t = startTime + (i * 0.5)
    bass.triggerAttackRelease(bassNotes[i % bassNotes.length], '8n', t)
  }

  let noteIdx = 0
  hitPoints.forEach((hit) => {
    const t = startTime + hit.time
    if (hit.magnitude > 0.55) {
      snare.triggerAttackRelease('16n', t)
    } else {
      pizz.triggerAttack(PIZZ_NOTES[noteIdx % PIZZ_NOTES.length], t)
      noteIdx++
    }
  })

  return () => {
    pizz.dispose()
    snare.dispose()
    snareFilter.dispose()
    bass.dispose()
    bassVol.dispose()
    masterVol.dispose()
  }
}
