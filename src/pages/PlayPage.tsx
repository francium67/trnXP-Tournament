import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { AppShell } from '../components/AppShell'
import { ChoiceCard } from '../components/ChoiceCard'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { ProgressBar } from '../components/ProgressBar'
import {
  chooseWinner,
  getCurrentMatch,
  getOverallProgress,
  getRemainingCount,
  getRoundMatchCount,
  undoLastChoice,
} from '../core/tournament'
import { getTestById } from '../data/getTest'
import { clearProgress, loadProgress, saveProgress } from '../storage/progressStorage'
import type { TournamentState } from '../types/tournament'

type DialogMode = 'restart' | 'home' | null

function isTextInput(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false
  return target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)
}

export function PlayPage() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const test = getTestById(id)
  const initial = test ? loadProgress(test) : { status: 'none' as const }
  const [state, setState] = useState<TournamentState | null>(
    initial.status === 'ready' ? initial.state : null,
  )
  const [selectedSide, setSelectedSide] = useState<'left' | 'right' | null>(null)
  const [dialogMode, setDialogMode] = useState<DialogMode>(null)
  const timerRef = useRef<number | null>(null)

  useEffect(() => () => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current)
  }, [])

  useEffect(() => {
    if (!test || !state) return
    if (state.status === 'complete') navigate(`/result/${test.id}`, { replace: true })
  }, [navigate, state, test])

  useEffect(() => {
    if (!state || state.status !== 'playing') return undefined
    const warnOnLeave = (event: BeforeUnloadEvent) => {
      event.preventDefault()
    }
    window.addEventListener('beforeunload', warnOnLeave)
    return () => window.removeEventListener('beforeunload', warnOnLeave)
  }, [state])

  const match = state ? getCurrentMatch(state) : null

  const select = useCallback((side: 'left' | 'right') => {
    if (!state || !match || selectedSide) return
    setSelectedSide(side)
    const winner = side === 'left' ? match.left : match.right
    timerRef.current = window.setTimeout(() => {
      const next = chooseWinner(state, winner.id)
      saveProgress(next)
      setState(next)
      setSelectedSide(null)
      if (next.status === 'complete') navigate(`/result/${state.testId}`, { replace: true })
    }, 190)
  }, [match, navigate, selectedSide, state])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (isTextInput(event.target) || event.repeat || selectedSide) return
      if (event.key === '1' || event.key === 'ArrowLeft') {
        event.preventDefault()
        select('left')
      }
      if (event.key === '2' || event.key === 'ArrowRight') {
        event.preventDefault()
        select('right')
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [select, selectedSide])

  if (!test || !state || initial.status === 'version-mismatch' || initial.status === 'corrupt') {
    return (
      <AppShell compactHeader>
        <section className="empty-state page-wrap">
          <span className="eyebrow">无法继续</span>
          <h1>这份进度不可用</h1>
          <p>{initial.status === 'version-mismatch' ? '测试内容已经更新，请重新开始。' : '没有找到有效的测试进度。'}</p>
          <button type="button" className="button button--primary" onClick={() => navigate(test ? `/test/${test.id}` : '/')}>
            {test ? '返回测试介绍' : '返回首页'}
          </button>
        </section>
      </AppShell>
    )
  }

  if (!match) return null

  const undo = () => {
    const previous = undoLastChoice(state)
    saveProgress(previous)
    setState(previous)
  }

  const confirmDialog = () => {
    if (dialogMode === 'restart') {
      clearProgress(test.id)
      navigate(`/test/${test.id}`, { replace: true })
    } else if (dialogMode === 'home') {
      navigate('/')
    }
    setDialogMode(null)
  }

  return (
    <AppShell compactHeader>
      <section className="play-page">
        <div className="play-topbar page-wrap">
          <div className="play-topbar__title">
            <span className="eyebrow">Round {state.roundNumber}</span>
            <h1>{test.title}</h1>
          </div>
          <button type="button" className="icon-text-button" onClick={() => setDialogMode('home')}>
            退出
          </button>
        </div>

        <div className="play-progress page-wrap">
          <ProgressBar value={getOverallProgress(state)} />
          <div className="play-stats">
            <span>第 <strong>{state.roundNumber}</strong> 轮</span>
            <span>本轮 <strong>{state.matchIndex + 1} / {getRoundMatchCount(state)}</strong></span>
            <span>剩余 <strong>{getRemainingCount(state)}</strong></span>
          </div>
        </div>

        <div className="choice-stage page-wrap" aria-live="polite">
          <ChoiceCard
            side="left"
            text={match.left.text}
            selected={selectedSide === 'left'}
            dimmed={selectedSide === 'right'}
            disabled={selectedSide !== null}
            onChoose={() => select('left')}
          />
          <div className="versus" aria-hidden="true"><span>OR</span><strong>VS</strong></div>
          <ChoiceCard
            side="right"
            text={match.right.text}
            selected={selectedSide === 'right'}
            dimmed={selectedSide === 'left'}
            disabled={selectedSide !== null}
            onChoose={() => select('right')}
          />
        </div>

        <div className="play-actions page-wrap">
          <button
            type="button"
            className="button button--ghost"
            onClick={undo}
            disabled={state.history.length === 0 || selectedSide !== null}
          >
            ↶ 撤销上一步
          </button>
          <button type="button" className="text-button" onClick={() => setDialogMode('restart')}>
            重新开始
          </button>
        </div>
      </section>

      <ConfirmDialog
        open={dialogMode !== null}
        title={dialogMode === 'restart' ? '确定要重新开始吗？' : '现在返回首页？'}
        description={dialogMode === 'restart' ? '当前进度将被清除。' : '当前进度已经保存，下次可以从首页继续。'}
        confirmLabel={dialogMode === 'restart' ? '重新开始' : '返回首页'}
        danger={dialogMode === 'restart'}
        onConfirm={confirmDialog}
        onCancel={() => setDialogMode(null)}
      />
    </AppShell>
  )
}
