import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { AppShell } from '../components/AppShell'
import { getTestById } from '../data/getTest'
import { createTournament } from '../core/tournament'
import { clearProgress, loadProgress, saveProgress } from '../storage/progressStorage'

export function TestIntroPage() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const test = getTestById(id)
  const [randomized, setRandomized] = useState(false)
  const [storageWarning, setStorageWarning] = useState('')

  if (!test) {
    return <MissingTest />
  }

  const progress = loadProgress(test)
  const canContinue = progress.status === 'ready' && progress.state.status === 'playing'
  const warning =
    progress.status === 'version-mismatch'
      ? '这个测试的内容已经更新，之前的进度无法继续。'
      : progress.status === 'corrupt'
        ? '检测到无法读取的旧进度。重新开始后会覆盖它。'
        : ''

  const begin = () => {
    clearProgress(test.id)
    const state = createTournament(test, randomized)
    if (!saveProgress(state)) setStorageWarning('浏览器无法保存进度，但你仍然可以继续完成本次测试。')
    navigate(state.status === 'complete' ? `/result/${test.id}` : `/play/${test.id}`)
  }

  return (
    <AppShell compactHeader>
      <section className="intro-page page-wrap">
        <Link className="back-link" to="/">← 返回首页</Link>
        <div className="intro-card">
          <div className="intro-card__meta">
            <span className="eyebrow">Ready to choose?</span>
            <span className="count-pill">{test.items.length} 个候选</span>
          </div>
          <h1>{test.title}</h1>
          <p>{test.description ?? '每次从两个选项中留下一个，直到产生唯一胜者。'}</p>

          <ol className="rule-list">
            <li><span>01</span><p><strong>必须二选一</strong>没有跳过，也没有平局。</p></li>
            <li><span>02</span><p><strong>胜者继续晋级</strong>奇数轮最后一项会自动轮空。</p></li>
            <li><span>03</span><p><strong>随时可以撤销</strong>中途关闭，进度也会保存在本机。</p></li>
          </ol>

          <label className="toggle-row">
            <span>
              <strong>随机顺序</strong>
              <small>开启后只在开始时打乱一次</small>
            </span>
            <input
              type="checkbox"
              checked={randomized}
              onChange={(event) => setRandomized(event.target.checked)}
            />
            <span className="toggle" aria-hidden="true" />
          </label>

          {warning && <div className="warning" role="alert">{warning}</div>}
          {storageWarning && <div className="warning" role="status">{storageWarning}</div>}

          <div className="intro-actions">
            {canContinue && (
              <button type="button" className="button button--ghost" onClick={() => navigate(`/play/${test.id}`)}>
                继续上次进度
              </button>
            )}
            <button type="button" className="button button--primary button--large" onClick={begin}>
              {canContinue ? '重新开始' : '开始测试'} <span aria-hidden="true">→</span>
            </button>
          </div>
        </div>
      </section>
    </AppShell>
  )
}

function MissingTest() {
  return (
    <AppShell compactHeader>
      <section className="empty-state page-wrap">
        <span className="eyebrow">404</span>
        <h1>没有找到这个测试</h1>
        <p>它可能已被删除，或浏览器中的本地数据已被清空。</p>
        <Link className="button button--primary" to="/">返回首页</Link>
      </section>
    </AppShell>
  )
}
