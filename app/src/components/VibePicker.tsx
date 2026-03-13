import type { Vibe, VibeId } from '../types'

const VIBES: Vibe[] = [
  { id: 'epic',   name: 'Epic',   emoji: '🎬', tagline: 'Orchestral drama' },
  { id: 'horror', name: 'Horror', emoji: '👻', tagline: 'Eerie tension'    },
  { id: 'heist',  name: 'Heist',  emoji: '🕵️', tagline: 'Sneaky suspense'  },
]

interface Props {
  selected: VibeId
  onChange: (id: VibeId) => void
  disabled?: boolean
}

export function VibePicker({ selected, onChange, disabled }: Props) {
  return (
    <div className="vibe-picker">
      {VIBES.map((v) => (
        <button
          key={v.id}
          className={`vibe-card${selected === v.id ? ' vibe-card--active' : ''}`}
          onClick={() => onChange(v.id)}
          disabled={disabled}
        >
          <span className="vibe-emoji">{v.emoji}</span>
          <span className="vibe-name">{v.name}</span>
          <span className="vibe-tagline">{v.tagline}</span>
        </button>
      ))}
    </div>
  )
}
