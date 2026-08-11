import { Link, useNavigate, useParams } from 'react-router-dom'
import { AppShell } from '../components/AppShell'
import { getWinner } from '../core/tournament'
import { getTestById } from '../data/getTest'
import { clearProgress, loadProgress } from '../storage/progressStorage'

export function ResultPage() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const test = getTestById(id)
  const progress = test ? loadProgress(test) : { status: 'none' as const }
  const state = progress.status === 'ready' ? progress.state : null
  const winner = state ? getWinner(state) : null

  if (!test || !state || !winner) {
    return (
      <AppShell compactHeader>
        <section className="empty-state page-wrap">
          <span className="eyebrow">结果未生成</span>
          <h1>还没有最终胜者</h1>
          <p>先完成一轮完整的二选一测试，再来查看结果。</p>
          <Link className="button button--primary" to={test ? `/test/${test.id}` : '/'}>
            {test ? '开始测试' : '返回首页'}
          </Link>
        </section>
      </AppShell>
    )
  }

  const retry = () => {
    clearProgress(test.id)
    navigate(`/test/${test.id}`, { replace: true })
  }

  return (
    <AppShell>
      <section className="result-page page-wrap">
        <div className="result-burst" aria-hidden="true">✦</div>
        <span className="eyebrow">Final choice</span>
        <p className="result-kicker">你的最终选择是</p>
        <h1>{winner.text}</h1>
        <p className="result-summary">
          从 {state.initialCount} 个候选中，经过 <strong>{state.choiceCount}</strong> 次二选一留下。
        </p>
        <div className="result-actions">
          <button type="button" className="button button--primary button--large" onClick={retry}>再测一次</button>
          <Link className="button button--ghost button--large" to="/">返回首页</Link>
        </div>

        <details className="journey">
          <summary>
            <span>查看选择过程</span>
            <small>{state.records.length} 条记录</small>
          </summary>
          <ol>
            {state.records.map((record, index) => (
              <li key={`${record.round}-${record.match}-${index}`}>
                <span className="journey__round">R{record.round}</span>
                <strong>{record.winner.text}</strong>
                <span aria-label="淘汰">›</span>
                <span>{record.loser.text}</span>
              </li>
            ))}
          </ol>
        </details>
      </section>
    </AppShell>
  )
}
