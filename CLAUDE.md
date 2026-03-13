# Synqo — Developer Guidelines

## Context
Synqo is a web app that analyzes a video for movement events and generates a synchronized soundtrack. This is the prototype/MVP phase — favor working code over abstractions.

## Pre-authorized permissions
- Edit any file in this directory and subdirectories without asking for confirmation.
- Run bash scripts in this directory without asking for confirmation.
- Start/stop dev servers without asking.

## Project layout
```
synqo/
  CLAUDE.md                        ← this file
  Synqo - Product Overview.md      ← product spec
  app/                             ← the web prototype
    package.json
    vite.config.ts
    index.html
    src/
      App.tsx                      ← main orchestrator
      types.ts                     ← HitPoint, VibeId
      lib/
        detectMovement.ts          ← canvas frame-diff → HitPoint[]
        vibes/
          index.ts                 ← dispatcher
          epic.ts / horror.ts / heist.ts
      components/
        VideoUploader.tsx
        VibePicker.tsx
        SynqoButton.tsx
        HitPointCanvas.tsx
```

## Architecture rules
- No backend. Everything runs in the browser.
- Audio engine: **Tone.js** — schedule sounds at absolute Tone.js times (`Tone.now() + offset`).
- Movement detection: **Canvas frame-differencing** at 5fps, 160×90px. Returns normalized `HitPoint[]` (local maxima only).
- Each vibe exports `playVibe(hitPoints, startTime): () => void`. The return value is a cleanup function — call it to dispose synths.
- Always `await Tone.start()` inside a user-gesture handler before scheduling anything.

## Dev server
```
cd app && npm run dev   →  http://localhost:5173
```

## Prototype scope (do not add)
- No export / share / watermark
- No camera capture (file upload only)
- No gallery / My Synqos
- No Auto-vibe
- Only 3 genres: Epic, Horror, Heist
