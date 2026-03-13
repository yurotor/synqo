export interface BPMResult {
  bpm: number
  beatTimes: number[] // seconds from audio start
}

// Decode an audio file (from object URL or data) into an AudioBuffer
export async function decodeAudioFile(url: string): Promise<AudioBuffer> {
  const ctx = new OfflineAudioContext(1, 1, 44100)
  const res = await fetch(url)
  const arrayBuffer = await res.arrayBuffer()
  return ctx.decodeAudioData(arrayBuffer)
}

export async function detectBPM(buffer: AudioBuffer): Promise<BPMResult> {
  const sr = buffer.sampleRate

  // Mix to mono
  const mono = new Float32Array(buffer.length)
  for (let c = 0; c < buffer.numberOfChannels; c++) {
    const ch = buffer.getChannelData(c)
    for (let i = 0; i < mono.length; i++) mono[i] += ch[i]
  }
  for (let i = 0; i < mono.length; i++) mono[i] /= buffer.numberOfChannels

  // Compute short-time energy with 10ms hops
  const hopSamples = Math.round(sr * 0.01)
  const winSamples = hopSamples * 4
  const numHops = Math.floor((mono.length - winSamples) / hopSamples)
  const energy = new Float32Array(numHops)

  for (let h = 0; h < numHops; h++) {
    const start = h * hopSamples
    let sum = 0
    for (let i = start; i < start + winSamples; i++) sum += mono[i] * mono[i]
    energy[h] = sum / winSamples
  }

  // Onset strength = positive energy flux (energy increase)
  const onset = new Float32Array(numHops)
  for (let h = 1; h < numHops; h++) {
    onset[h] = Math.max(0, energy[h] - energy[h - 1])
  }

  // Smooth onset curve
  const smoothed = smooth(onset, 3)

  // Pick onset peaks above local mean, minimum 0.25s apart
  const minHops = Math.round(0.25 / 0.01)
  const beats = pickPeaks(smoothed, minHops)

  // Convert hop indices → seconds
  const beatTimes = beats.map((h) => (h * hopSamples) / sr)

  // BPM from median inter-beat interval
  const bpm = beatTimesToBPM(beatTimes)

  return { bpm, beatTimes }
}

// Find the best offset (seconds into the audio) to start playback so that
// audio beats most closely coincide with video hit point times.
export function findBestOffset(
  audioBeatTimes: number[],
  videoHitTimes: number[],
  audioDuration: number,
): number {
  if (audioBeatTimes.length === 0 || videoHitTimes.length === 0) return 0

  const firstHit = videoHitTimes[0]
  const lastHit = videoHitTimes[videoHitTimes.length - 1]

  let bestOffset = 0
  let bestScore = -Infinity

  // Try starting the audio so that each of the first N beats aligns with the
  // first video hit, then score how many other hits align well.
  const candidates = audioBeatTimes.slice(0, Math.min(32, audioBeatTimes.length))

  for (const beatTime of candidates) {
    // If we start audio at offset `beatTime`, then audio beat at beatTime
    // will play at video time 0. We want a beat to coincide with firstHit.
    const offset = beatTime - firstHit
    if (offset < 0 || offset > audioDuration - (lastHit + 1)) continue

    let score = 0
    for (const hit of videoHitTimes) {
      const audioTime = hit + offset
      // Find nearest audio beat to this video hit time
      const nearest = audioBeatTimes.reduce((best, b) =>
        Math.abs(b - audioTime) < Math.abs(best - audioTime) ? b : best,
      )
      const dist = Math.abs(nearest - audioTime)
      if (dist < 0.12) score += 2
      else if (dist < 0.25) score += 1
    }

    if (score > bestScore) {
      bestScore = score
      bestOffset = offset
    }
  }

  return Math.max(0, bestOffset)
}

// ── Helpers ────────────────────────────────────────────────────────────────

function smooth(arr: Float32Array, radius: number): Float32Array {
  const out = new Float32Array(arr.length)
  for (let i = 0; i < arr.length; i++) {
    let sum = 0, count = 0
    for (let j = Math.max(0, i - radius); j <= Math.min(arr.length - 1, i + radius); j++) {
      sum += arr[j]; count++
    }
    out[i] = sum / count
  }
  return out
}

function pickPeaks(arr: Float32Array, minSpacing: number): number[] {
  const mean = arr.reduce((a, b) => a + b, 0) / arr.length
  const threshold = mean * 1.5
  const peaks: number[] = []
  let lastPeak = -minSpacing

  for (let i = 1; i < arr.length - 1; i++) {
    if (
      arr[i] > threshold &&
      arr[i] >= arr[i - 1] &&
      arr[i] >= arr[i + 1] &&
      i - lastPeak >= minSpacing
    ) {
      peaks.push(i)
      lastPeak = i
    }
  }
  return peaks
}

function beatTimesToBPM(beatTimes: number[]): number {
  if (beatTimes.length < 2) return 120
  const intervals = beatTimes.slice(1).map((t, i) => t - beatTimes[i])
  intervals.sort((a, b) => a - b)
  const median = intervals[Math.floor(intervals.length / 2)]
  const bpm = 60 / median
  // Clamp to sane range and snap to common double/half tempos
  if (bpm > 180) return bpm / 2
  if (bpm < 60) return bpm * 2
  return bpm
}
