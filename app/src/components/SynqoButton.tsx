type AppState = 'idle' | 'analyzing' | 'loading' | 'playing' | 'ready'

interface Props {
  state: AppState
  progress: number
  onClick: () => void
  disabled?: boolean
}

const LABELS: Record<AppState, string> = {
  idle:      'Synqo it ✨',
  analyzing: 'Analyzing…',
  loading:   'Loading instruments…',
  playing:   'Playing…',
  ready:     'Synqo again 🔀',
}

export function SynqoButton({ state, progress, onClick, disabled: disabledProp }: Props) {
  const disabled = disabledProp || state === 'analyzing' || state === 'loading' || state === 'playing'

  return (
    <div className="synqo-btn-wrap">
      {state === 'analyzing' && (
        <div className="progress-bar">
          <div className="progress-bar-fill" style={{ width: `${progress}%` }} />
        </div>
      )}
      <button
        className={`synqo-btn synqo-btn--${state}`}
        onClick={onClick}
        disabled={disabled}
      >
        {LABELS[state]}
      </button>
    </div>
  )
}
