import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { AppShell } from '../components/AppShell'
import { importTest, ImportError } from '../import'
import { getCustomTest, saveCustomTest } from '../storage/customTestStorage'
import type { TestDefinition } from '../types/test'
import { createCustomTestId, createItems } from '../utils/id'

type Mode = 'manual' | 'import'

export function CreateTestPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const existing = id ? getCustomTest(id) : undefined
  const [mode, setMode] = useState<Mode>('manual')
  const [title, setTitle] = useState(existing?.title ?? '')
  const [manualInput, setManualInput] = useState(existing?.items.map((item) => item.text).join('\n') ?? '')
  const [importInput, setImportInput] = useState('')
  const [error, setError] = useState('')
  const items = useMemo(() => createItems(manualInput.split(/\r?\n/)), [manualInput])

  const persist = (test: TestDefinition) => {
    if (!saveCustomTest(test)) {
      setError('浏览器无法保存测试，请检查是否禁用了本地存储。')
      return
    }
    navigate(`/test/${test.id}`)
  }

  const saveManual = () => {
    const cleanTitle = title.trim()
    if (!cleanTitle) return setError('请填写测试名称。')
    if (items.length < 2) return setError('至少需要 2 个不重复的有效选项。')
    const timestamp = new Date().toISOString()
    persist({
      id: existing?.id ?? createCustomTestId(cleanTitle),
      title: cleanTitle,
      items,
      version: existing ? existing.version + 1 : 1,
      source: 'custom',
      shareId: existing?.shareId,
      createdAt: existing?.createdAt ?? timestamp,
      updatedAt: timestamp,
    })
  }

  const saveImport = () => {
    try {
      const parsed = importTest(importInput, { title })
      persist(parsed)
    } catch (caught) {
      setError(caught instanceof ImportError ? caught.message : '导入失败，请检查内容。')
    }
  }

  return (
    <AppShell compactHeader>
      <section className="create-page page-wrap">
        <Link className="back-link" to="/">← 返回首页</Link>
        <div className="create-heading">
          <span className="eyebrow">Build your bracket</span>
          <h1>{existing ? '编辑测试' : '创建自己的测试'}</h1>
          <p>把任何纠结变成二选一。内容只保存在当前浏览器，不会上传。</p>
        </div>

        {!existing && (
          <div className="segmented" role="tablist" aria-label="创建方式">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'manual'}
              className={mode === 'manual' ? 'is-active' : ''}
              onClick={() => { setMode('manual'); setError('') }}
            >
              手动创建
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'import'}
              className={mode === 'import' ? 'is-active' : ''}
              onClick={() => { setMode('import'); setError('') }}
            >
              导入测试
            </button>
          </div>
        )}

        <div className="form-card">
          <label className="field">
            <span>测试名称</span>
            <input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder={mode === 'import' ? '可留空，优先使用导入内容中的标题' : '例如：我最喜欢的角色'}
              maxLength={80}
            />
          </label>

          {mode === 'manual' || existing ? (
            <label className="field">
              <span>候选选项 <small>一行一个，重复项会自动去除</small></span>
              <textarea
                value={manualInput}
                onChange={(event) => setManualInput(event.target.value)}
                placeholder={'角色 A\n角色 B\n角色 C\n角色 D'}
                rows={12}
              />
              <span className={`field-count ${items.length > 256 ? 'field-count--warning' : ''}`}>
                已识别 {items.length} 个有效选项
                {items.length > 256 && ' · 超过 256 项，测试会非常长'}
              </span>
            </label>
          ) : (
            <label className="field">
              <span>粘贴纯文本或 JSON v1</span>
              <textarea
                value={importInput}
                onChange={(event) => setImportInput(event.target.value)}
                placeholder={'纯文本：\n我的测试\n角色 A\n角色 B\n\n或粘贴 JSON v1'}
                rows={14}
              />
              <span className="field-count">会自动识别 JSON 或一行一个选项的纯文本</span>
            </label>
          )}

          {error && <div className="warning" role="alert">{error}</div>}
          <button
            type="button"
            className="button button--primary button--large form-submit"
            onClick={mode === 'manual' || existing ? saveManual : saveImport}
          >
            {existing ? '保存修改' : '创建测试'} <span aria-hidden="true">→</span>
          </button>
        </div>

        {mode === 'import' && !existing && (
          <aside className="format-note">
            <strong>支持的暂定格式</strong>
            <p>纯文本会按行读取；JSON 当前支持 <code>{'{ "version": 1, "title": "...", "items": [...] }'}</code>。</p>
          </aside>
        )}
      </section>
    </AppShell>
  )
}
