import type { Arrangement } from './types'

// D minor, 90 BPM — orchestral swell + horn melody
export const epicArrangement: Arrangement = {
  referenceBpm: 90,
  durationBeats: 16,

  // Low strings / cello pedal + movement
  bassNotes: [
    // Dm pedal with movement
    { note: 'D2',  beat: 0,  duration: 2 },
    { note: 'A2',  beat: 2,  duration: 2 },
    { note: 'Bb2', beat: 4,  duration: 2 },
    { note: 'F2',  beat: 6,  duration: 2 },
    { note: 'D2',  beat: 8,  duration: 2 },
    { note: 'A2',  beat: 10, duration: 2 },
    { note: 'G2',  beat: 12, duration: 2 },
    { note: 'A2',  beat: 14, duration: 2 },
  ],

  // Horn melody — heroic motif
  melodyNotes: [
    // Main theme
    { note: 'D4',  beat: 0,    duration: 1,   gain: 1.0 },
    { note: 'F4',  beat: 1,    duration: 0.5, gain: 0.9 },
    { note: 'A4',  beat: 1.5,  duration: 1.5, gain: 1.0 },
    { note: 'D5',  beat: 3,    duration: 1,   gain: 1.1 },
    { note: 'C5',  beat: 4,    duration: 0.5, gain: 1.0 },
    { note: 'Bb4', beat: 4.5,  duration: 1.5, gain: 1.0 },
    { note: 'F4',  beat: 6,    duration: 2,   gain: 0.9 },

    // Repeat with variation
    { note: 'D4',  beat: 8,    duration: 1,   gain: 1.0 },
    { note: 'F4',  beat: 9,    duration: 0.5, gain: 0.9 },
    { note: 'A4',  beat: 9.5,  duration: 1.5, gain: 1.0 },
    { note: 'D5',  beat: 11,   duration: 0.5, gain: 1.1 },
    { note: 'E5',  beat: 11.5, duration: 0.5, gain: 1.1 },
    { note: 'F5',  beat: 12,   duration: 1,   gain: 1.2 },
    { note: 'E5',  beat: 13,   duration: 0.5, gain: 1.1 },
    { note: 'D5',  beat: 13.5, duration: 0.5, gain: 1.0 },
    { note: 'A4',  beat: 14,   duration: 2,   gain: 1.0 },
  ],

  accentBeats: [0, 3, 8, 11],
}
