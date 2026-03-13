export interface Note {
  note: string   // e.g. 'C4', 'Eb3'
  beat: number   // beat number (0-indexed) in the phrase
  duration: number // in beats
  gain?: number
}

export interface Arrangement {
  referenceBpm: number
  durationBeats: number
  bassNotes: Note[]
  melodyNotes: Note[]
  accentBeats: number[] // beats where hit-point accents should fire
}
