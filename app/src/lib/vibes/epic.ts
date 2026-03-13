import * as Tone from 'tone'
import type { HitPoint } from '../../types'

export function playEpic(hitPoints: HitPoint[], startTime: number): () => void {
  const dest = Tone.getDestination()

  const kick = new Tone.MembraneSynth({
    pitchDecay: 0.12,
    octaves: 9,
    envelope: { attack: 0.002, decay: 0.5, sustain: 0, release: 0.1 },
  }).connect(new Tone.Volume(-4).toDestination())

  const stabVol = new Tone.Volume(-10).toDestination()
  const stab = new Tone.PolySynth(Tone.Synth, {
    oscillator: { type: 'sawtooth' },
    envelope: { attack: 0.005, decay: 0.6, sustain: 0.1, release: 1.5 },
  }).connect(stabVol)

  const cymbalVol = new Tone.Volume(-14).toDestination()
  const cymbal = new Tone.MetalSynth({
    envelope: { attack: 0.001, decay: 0.3, release: 0.1 },
    harmonicity: 5.1,
    modulationIndex: 32,
    resonance: 4000,
    octaves: 1.5,
  }).connect(cymbalVol)

  // MetalSynth requires ≥0.3s between triggers — track last cymbal time
  let lastCymbalTime = -1

  hitPoints.forEach((hit) => {
    const t = startTime + hit.time
    if (hit.magnitude > 0.65) {
      kick.triggerAttackRelease('C1', '8n', t)
      stab.triggerAttackRelease(['C3', 'G3', 'C4'], '4n', t)
      if (t - lastCymbalTime >= 0.35) {
        cymbal.triggerAttackRelease('16n', t + 0.01)
        lastCymbalTime = t
      }
    } else if (hit.magnitude > 0.35) {
      kick.triggerAttackRelease('C1', '8n', t)
    } else {
      kick.triggerAttackRelease('C2', '16n', t)
    }
  })

  void dest

  return () => {
    kick.dispose()
    stab.dispose()
    stabVol.dispose()
    cymbal.dispose()
    cymbalVol.dispose()
  }
}
