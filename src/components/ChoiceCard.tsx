interface ChoiceCardProps {
  side: 'left' | 'right'
  text: string
  selected: boolean
  dimmed: boolean
  disabled: boolean
  onChoose: () => void
}

export function ChoiceCard({
  side,
  text,
  selected,
  dimmed,
  disabled,
  onChoose,
}: ChoiceCardProps) {
  const shortcut = side === 'left' ? '1 / ←' : '2 / →'
  return (
    <button
      type="button"
      className={`choice-card choice-card--${side} ${selected ? 'is-selected' : ''} ${dimmed ? 'is-dimmed' : ''}`}
      onClick={onChoose}
      disabled={disabled}
      aria-label={`选择${text}，快捷键 ${shortcut}`}
    >
      <span className="choice-card__key" aria-hidden="true">{shortcut}</span>
      <span className="choice-card__text">{text}</span>
      <span className="choice-card__hint">选这个</span>
    </button>
  )
}
