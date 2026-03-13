import type { Arrangement } from './types'

// B diminished / atonal, 60 BPM — long silences, sudden stabs
export const horrorArrangement: Arrangement = {
  referenceBpm: 60,
  durationBeats: 16,

  // Cello creep — slow chromatic descent
  bassNotes: [
    { note: 'B1',  beat: 0,  duration: 3,   gain: 0.6 },
    { note: 'Bb1', beat: 4,  duration: 3,   gain: 0.6 },
    { note: 'A1',  beat: 8,  duration: 3,   gain: 0.6 },
    { note: 'Ab1', beat: 12, duration: 4,   gain: 0.7 },
  ],

  // High violin stabs — sparse, unsettling
  melodyNotes: [
    { note: 'F5',  beat: 1.5,  duration: 0.1, gain: 1.2 },
    { note: 'E5',  beat: 1.6,  duration: 0.8, gain: 0.7 },

    { note: 'Db5', beat: 5.5,  duration: 0.1, gain: 1.2 },
    { note: 'C5',  beat: 5.6,  duration: 0.8, gain: 0.7 },

    { note: 'B4',  beat: 9.5,  duration: 0.1, gain: 1.2 },
    { note: 'Bb4', beat: 9.6,  duration: 0.8, gain: 0.7 },

    { note: 'G5',  beat: 13,   duration: 0.1, gain: 1.4 },
    { note: 'F#5', beat: 13.1, duration: 1.5, gain: 0.8 },
    { note: 'E5',  beat: 14.8, duration: 1.2, gain: 0.6 },
  ],

  accentBeats: [1.5, 5.5, 9.5, 13],
}
