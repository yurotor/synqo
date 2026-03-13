import { useCallback, useRef, useState } from 'react'
import { VideoUploader } from './components/VideoUploader'
import { SynqoButton } from './components/SynqoButton'
import { HitPointCanvas } from './components/HitPointCanvas'
import { detectMovement } from './lib/detectMovement'
import { profileVideo, autoSelectVibe } from './lib/autoSelectVibe'
import { playArrangement } from './lib/arrangements/player'
import type { HitPoint, VibeId } from './types'
import './App.css'

type AppState = 'idle' | 'analyzing' | 'loading' | 'playing' | 'ready'

const VIBE_LABELS: Record<VibeId, { emoji: string; name: string }> = {
  heist:  { emoji: '🕵️', name: 'Heist'  },
  epic:   { emoji: '🎬', name: 'Epic'   },
  horror: { emoji: '👻', name: 'Horror' },
}

export default function App() {
  const [videoUrl, setVideoUrl] = useState<string | null>(null)
  const [hitPoints, setHitPoints] = useState<HitPoint[]>([])
  const [appState, setAppState] = useState<AppState>('idle')
  const [progress, setProgress] = useState(0)
  const [selectedVibe, setSelectedVibe] = useState<{ vibe: VibeId; reason: string } | null>(null)

  const videoRef = useRef<HTMLVideoElement>(null)
  const stopRef = useRef<() => void>(() => {})
  const audioCtxRef = useRef<AudioContext | null>(null)
  const cachedHitsRef = useRef<HitPoint[]>([])

  const handleVideoSelect = (url: string) => {
    if (videoUrl) URL.revokeObjectURL(videoUrl)
    setVideoUrl(url)
    setHitPoints([])
    cachedHitsRef.current = []
    setAppState('idle')
    setProgress(0)
    setSelectedVibe(null)
    stopRef.current()
  }

  const handleSynqo = useCallback(async () => {
    const video = videoRef.current
    if (!video) return

    stopRef.current()
    video.pause()
    video.currentTime = 0

    if (!audioCtxRef.current) {
      audioCtxRef.current = new AudioContext()
    } else if (audioCtxRef.current.state === 'suspended') {
      await audioCtxRef.current.resume()
    }

    // Step 1: Detect movement (cached after first run on this video)
    let hits = cachedHitsRef.current
    if (hits.length === 0) {
      setAppState('analyzing')
      setProgress(0)
      try {
        hits = await detectMovement(video, setProgress)
        cachedHitsRef.current = hits
        setHitPoints(hits)
      } catch (e) {
        console.error('Video analysis failed', e)
        setAppState('idle')
        return
      }
    }

    // Step 2: Auto-select vibe from movement profile
    const profile = profileVideo(hits)
    const vibeResult = autoSelectVibe(profile)
    setSelectedVibe(vibeResult)

    // Step 3: Load soundfont instruments + schedule arrangement
    setAppState('loading')
    const audioCtx = audioCtxRef.current
    const startTime = audioCtx.currentTime + 0.25

    let result: { stop: () => void }
    try {
      result = await playArrangement(vibeResult.vibe, hits, startTime, profile.bpm, audioCtx)
    } catch (e) {
      console.error('Arrangement failed', e)
      setAppState('ready')
      return
    }

    stopRef.current = result.stop
    setAppState('playing')

    video.currentTime = 0
    await new Promise((r) => setTimeout(r, 250))
    video.play().catch(console.error)

    video.onended = () => {
      result.stop()
      setAppState('ready')
    }
  }, [])

  return (
    <div className="app">
      <header className="app-header">
        <h1 className="app-logo">Synqo</h1>
        <p className="app-tagline">Point. Shoot. Soundtrack.</p>
      </header>

      <main className="app-main">
        {!videoUrl ? (
          <VideoUploader onSelect={handleVideoSelect} />
        ) : (
          <div className="player-section">
            <div className="video-wrapper">
              <video
                ref={videoRef}
                src={videoUrl}
                playsInline
                className="main-video"
              />
              <HitPointCanvas hitPoints={hitPoints} videoRef={videoRef} />
            </div>

            {selectedVibe && (
              <div className="vibe-reveal">
                <span className="vibe-reveal-emoji">{VIBE_LABELS[selectedVibe.vibe].emoji}</span>
                <div className="vibe-reveal-text">
                  <span className="vibe-reveal-name">{VIBE_LABELS[selectedVibe.vibe].name}</span>
                  <span className="vibe-reveal-reason">{selectedVibe.reason}</span>
                </div>
              </div>
            )}

            <SynqoButton
              state={appState}
              progress={progress}
              onClick={handleSynqo}
            />

            <button
              className="change-video-btn"
              onClick={() => { stopRef.current(); setVideoUrl(null); setAppState('idle') }}
            >
              ← Change video
            </button>
          </div>
        )}
      </main>
    </div>
  )
}
