import type { Arrangement } from './types'

// C minor, 100 BPM — classic spy/heist feel
// Pizzicato bass walking + piano spy motif
export const heistArrangement: Arrangement = {
  referenceBpm: 100,
  durationBeats: 16,

  // Walking bass line — pizzicato strings
  bassNotes: [
    // Bar 1
    { note: 'C2',  beat: 0,    duration: 0.4 },
    { note: 'D2',  beat: 0.75, duration: 0.4 },
    { note: 'Eb2', beat: 1.5,  duration: 0.4 },
    { note: 'F2',  beat: 2.25, duration: 0.4 },
    { note: 'G2',  beat: 3,    duration: 0.4 },
    { note: 'F2',  beat: 3.75, duration: 0.4 },
    // Bar 2
    { note: 'Eb2', beat: 4,    duration: 0.4 },
    { note: 'D2',  beat: 4.75, duration: 0.4 },
    { note: 'C2',  beat: 5.5,  duration: 0.4 },
    { note: 'Bb1', beat: 6.25, duration: 0.4 },
    { note: 'Ab1', beat: 7,    duration: 0.4 },
    { note: 'G1',  beat: 7.75, duration: 0.4 },
    // Bar 3
    { note: 'Ab1', beat: 8,    duration: 0.4 },
    { note: 'Bb1', beat: 8.75, duration: 0.4 },
    { note: 'C2',  beat: 9.5,  duration: 0.4 },
    { note: 'D2',  beat: 10.25,duration: 0.4 },
    { note: 'Eb2', beat: 11,   duration: 0.4 },
    { note: 'F2',  beat: 11.75,duration: 0.4 },
    // Bar 4
    { note: 'G2',  beat: 12,   duration: 0.4 },
    { note: 'Ab2', beat: 12.75,duration: 0.4 },
    { note: 'G2',  beat: 13.5, duration: 0.4 },
    { note: 'F2',  beat: 14,   duration: 0.4 },
    { note: 'Eb2', beat: 14.5, duration: 0.4 },
    { note: 'D2',  beat: 15,   duration: 0.4 },
    { note: 'C2',  beat: 15.5, duration: 0.4 },
  ],

  // Spy melody — piano, upper register
  melodyNotes: [
    { note: 'Eb4', beat: 0.5,  duration: 1.5, gain: 0.8 },
    { note: 'D4',  beat: 2.25, duration: 0.4, gain: 0.8 },
    { note: 'C4',  beat: 3,    duration: 1.5, gain: 0.9 },
    { note: 'Bb3', beat: 4.75, duration: 0.4, gain: 0.8 },
    { note: 'G3',  beat: 5.5,  duration: 1.5, gain: 0.8 },
    { note: 'Ab3', beat: 7.25, duration: 0.4, gain: 0.7 },
    { note: 'Bb3', beat: 8,    duration: 1,   gain: 0.8 },
    { note: 'C4',  beat: 9.25, duration: 0.4, gain: 0.8 },
    { note: 'D4',  beat: 10,   duration: 0.4, gain: 0.8 },
    { note: 'Eb4', beat: 10.5, duration: 0.4, gain: 0.9 },
    { note: 'F4',  beat: 11,   duration: 1.5, gain: 0.9 },
    { note: 'Eb4', beat: 12.5, duration: 0.4, gain: 0.8 },
    { note: 'D4',  beat: 13,   duration: 0.4, gain: 0.8 },
    { note: 'C4',  beat: 13.5, duration: 2,   gain: 1.0 },
  ],

  accentBeats: [0, 4, 8, 12],
}
