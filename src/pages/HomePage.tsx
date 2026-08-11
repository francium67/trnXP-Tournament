import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AppShell } from '../components/AppShell'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { TestCard } from '../components/TestCard'
import { defaultTests } from '../data/defaultTests'
import { toJsonV1 } from '../import'
import { deleteCustomTest, getCustomTests } from '../storage/customTestStorage'
import { clearProgress, loadProgress } from '../storage/progressStorage'
import type { TestDefinition } from '../types/test'
import { safeFileName } from '../utils/id'

function downloadTest(test: TestDefinition): void {
  const content = JSON.stringify(toJsonV1(test), null, 2)
  const url = URL.createObjectURL(new Blob([content], { type: 'application/json' }))
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = `${safeFileName(test.title)}.json`
  anchor.click()
  URL.revokeObjectURL(url)
}

function progressInfo(test: TestDefinition): { label?: string; canContinue: boolean } {
  const progress = loadProgress(test)
  if (progress.status === 'version-mismatch') {
    return { label: '题库已更新，需要重新开始', canContinue: false }
  }
  if (progress.status === 'corrupt') return { label: '旧进度已损坏，可重新开始', canContinue: false }
  if (progress.status === 'ready' && progress.state.status === 'playing') {
    return { label: `有未完成的测试 · 已选 ${progress.state.choiceCount} 次`, canContinue: true }
  }
  return { canContinue: false }
}

export function HomePage() {
  const navigate = useNavigate()
  const [customTests, setCustomTests] = useState(() => getCustomTests())
  const [deleteTarget, setDeleteTarget] = useState<TestDefinition | null>(null)
  const [notice, setNotice] = useState('')
  const allProgress = useMemo(
    () => new Map([...defaultTests, ...customTests].map((test) => [test.id, progressInfo(test)])),
    [customTests],
  )

  const start = (test: TestDefinition) => {
    const info = allProgress.get(test.id)
    if (info?.label) clearProgress(test.id)
    navigate(`/test/${test.id}`)
  }

  const copyTest = async (test: TestDefinition) => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(toJsonV1(test), null, 2))
      setNotice(`已复制「${test.title}」的 JSON 数据。`)
    } catch {
      setNotice('复制失败，请使用“导出”下载 JSON 文件。')
    }
  }

  const confirmDelete = () => {
    if (!deleteTarget) return
    deleteCustomTest(deleteTarget.id)
    clearProgress(deleteTarget.id)
    setCustomTests(getCustomTests())
    setDeleteTarget(null)
  }

  return (
    <AppShell>
      <section className="hero section-wrap">
        <div className="hero__copy">
          <span className="eyebrow">二选一 · 一直选到最后</span>
          <h1>如果只能留下一个，<br /><em>你会选谁？</em></h1>
          <p>不打分，不跳过。每次只凭直觉留下一个，直到你的偏好浮出水面。</p>
        </div>
        <div className="hero__stamp" aria-hidden="true">
          <span>NO</span><strong>中间</strong><span>答案</span>
        </div>
      </section>

      <section className="section-wrap section-block" aria-labelledby="built-in-title">
        <div className="section-heading">
          <div>
            <span className="eyebrow">Pick a test</span>
            <h2 id="built-in-title">选择一个测试</h2>
          </div>
          <p>两边没有正确答案，只有你的答案。</p>
        </div>
        <div className="test-grid">
          {defaultTests.map((test, index) => {
            const info = allProgress.get(test.id)
            return (
              <TestCard
                key={test.id}
                test={test}
                index={index}
                progressLabel={info?.label}
                onContinue={info?.canContinue ? () => navigate(`/play/${test.id}`) : undefined}
                onStart={() => start(test)}
              />
            )
          })}
        </div>
      </section>

      <section className="section-wrap create-callout">
        <div>
          <span className="eyebrow">Make it yours</span>
          <h2>想测点别的？</h2>
          <p>一行一个选项，几秒钟就能创建或导入自己的淘汰测试。</p>
        </div>
        <button type="button" className="button button--ink" onClick={() => navigate('/create')}>
          创建 / 导入测试 <span aria-hidden="true">↗</span>
        </button>
      </section>

      {customTests.length > 0 && (
        <section className="section-wrap section-block" aria-labelledby="my-tests-title">
          <div className="section-heading">
            <div>
              <span className="eyebrow">Saved locally</span>
              <h2 id="my-tests-title">我的测试</h2>
            </div>
            <p>这些内容只保存在当前浏览器。</p>
          </div>
          {notice && <div className="notice" role="status">{notice}</div>}
          <div className="test-grid test-grid--custom">
            {customTests.map((test) => {
              const info = allProgress.get(test.id)
              return (
                <TestCard
                  key={test.id}
                  test={test}
                  progressLabel={info?.label}
                  onContinue={info?.canContinue ? () => navigate(`/play/${test.id}`) : undefined}
                  onStart={() => start(test)}
                  actions={
                    <>
                      <button type="button" onClick={() => navigate(`/create/${test.id}`)}>编辑</button>
                      <button type="button" onClick={() => downloadTest(test)}>导出</button>
                      <button type="button" onClick={() => void copyTest(test)}>复制数据</button>
                      <button type="button" className="text-danger" onClick={() => setDeleteTarget(test)}>删除</button>
                    </>
                  }
                />
              )
            })}
          </div>
        </section>
      )}

      <ConfirmDialog
        open={deleteTarget !== null}
        title="删除这个测试？"
        description={`「${deleteTarget?.title ?? ''}」及其测试进度会从这个浏览器中删除，且无法撤销。`}
        confirmLabel="删除"
        danger
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </AppShell>
  )
}
