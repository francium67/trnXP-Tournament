import type { ReactNode } from 'react'
import type { TestDefinition } from '../types/test'

interface TestCardProps {
  test: TestDefinition
  index?: number
  progressLabel?: string
  onStart: () => void
  onContinue?: () => void
  actions?: ReactNode
}

export function TestCard({
  test,
  index,
  progressLabel,
  onStart,
  onContinue,
  actions,
}: TestCardProps) {
  return (
    <article className="test-card">
      <div className="test-card__topline">
        {index !== undefined && <span className="test-card__number">0{index + 1}</span>}
        <span className="count-pill">{test.items.length} 个候选</span>
      </div>
      <div>
        <h3>{test.title}</h3>
        {test.description && <p>{test.description}</p>}
      </div>
      {progressLabel && <div className="saved-badge"><span />{progressLabel}</div>}
      <div className="test-card__actions">
        {onContinue && (
          <button type="button" className="button button--primary" onClick={onContinue}>
            继续
          </button>
        )}
        <button
          type="button"
          className={`button ${onContinue ? 'button--ghost' : 'button--primary'}`}
          onClick={onStart}
        >
          {onContinue ? '重新开始' : '开始测试'}
        </button>
      </div>
      {actions && <div className="test-card__utility">{actions}</div>}
    </article>
  )
}
