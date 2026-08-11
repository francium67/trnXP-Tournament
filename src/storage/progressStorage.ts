import type { TestDefinition } from '../types/test'
import type { SavedProgress, TournamentState } from '../types/tournament'
import { readJson, removeStored, writeJson } from './safeStorage'

const PREFIX = 'xp-tournament:progress:'

export type ProgressResult =
  | { status: 'none' }
  | { status: 'ready'; state: TournamentState }
  | { status: 'version-mismatch' }
  | { status: 'corrupt' }

function key(testId: string): string {
  return `${PREFIX}${testId}`
}

function isTournamentState(value: unknown): value is TournamentState {
  if (typeof value !== 'object' || value === null) return false
  const state = value as Partial<TournamentState>
  return (
    typeof state.testId === 'string' &&
    typeof state.testVersion === 'number' &&
    typeof state.testTitle === 'string' &&
    typeof state.initialCount === 'number' &&
    typeof state.roundNumber === 'number' &&
    typeof state.matchIndex === 'number' &&
    typeof state.choiceCount === 'number' &&
    typeof state.randomized === 'boolean' &&
    Array.isArray(state.currentRound) &&
    Array.isArray(state.roundWinners) &&
    Array.isArray(state.records) &&
    Array.isArray(state.history) &&
    ['playing', 'complete', 'invalid'].includes(state.status ?? '')
  )
}

export function loadProgress(test: TestDefinition): ProgressResult {
  const saved = readJson<unknown>(key(test.id))
  if (saved === null) {
    try {
      return globalThis.localStorage?.getItem(key(test.id)) ? { status: 'corrupt' } : { status: 'none' }
    } catch {
      return { status: 'none' }
    }
  }
  if (typeof saved !== 'object' || !saved) return { status: 'corrupt' }
  const progress = saved as Partial<SavedProgress>
  if (progress.schemaVersion !== 1 || !isTournamentState(progress.state)) {
    return { status: 'corrupt' }
  }
  if (progress.testId !== test.id || progress.testVersion !== test.version) {
    return { status: 'version-mismatch' }
  }
  return { status: 'ready', state: progress.state }
}

export function saveProgress(state: TournamentState): boolean {
  const progress: SavedProgress = {
    schemaVersion: 1,
    testId: state.testId,
    testVersion: state.testVersion,
    state,
  }
  return writeJson(key(state.testId), progress)
}

export function clearProgress(testId: string): void {
  removeStored(key(testId))
}
