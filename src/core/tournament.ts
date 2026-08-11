import type { TestDefinition, TestItem } from '../types/test'
import type {
  Match,
  TournamentSnapshot,
  TournamentState,
} from '../types/tournament'
import { fisherYates } from '../utils/shuffle'

function now(): string {
  return new Date().toISOString()
}

function snapshot(state: TournamentState): TournamentSnapshot {
  return {
    currentRound: [...state.currentRound],
    roundNumber: state.roundNumber,
    matchIndex: state.matchIndex,
    roundWinners: [...state.roundWinners],
    records: [...state.records],
    choiceCount: state.choiceCount,
    status: state.status,
  }
}

export function createTournament(
  test: TestDefinition,
  randomized = false,
  random = Math.random,
): TournamentState {
  const items = randomized ? fisherYates(test.items, random) : [...test.items]
  const timestamp = now()
  return {
    testId: test.id,
    testVersion: test.version,
    testTitle: test.title,
    initialCount: items.length,
    randomized,
    currentRound: items,
    roundNumber: 1,
    matchIndex: 0,
    roundWinners: [],
    records: [],
    choiceCount: 0,
    history: [],
    status: items.length === 0 ? 'invalid' : items.length === 1 ? 'complete' : 'playing',
    startedAt: timestamp,
    updatedAt: timestamp,
  }
}

export function getRoundMatchCount(state: TournamentState): number {
  return Math.floor(state.currentRound.length / 2)
}

export function getCurrentMatch(state: TournamentState): Match | null {
  if (state.status !== 'playing') return null
  const offset = state.matchIndex * 2
  const left = state.currentRound[offset]
  const right = state.currentRound[offset + 1]
  if (!left || !right) return null
  return {
    round: state.roundNumber,
    match: state.matchIndex + 1,
    left,
    right,
  }
}

export function getBye(state: TournamentState): TestItem | null {
  if (state.currentRound.length % 2 === 0) return null
  return state.currentRound[state.currentRound.length - 1] ?? null
}

export function chooseWinner(
  state: TournamentState,
  winnerId: string,
): TournamentState {
  const match = getCurrentMatch(state)
  if (!match) throw new Error('当前没有可进行的对决。')

  const winner = [match.left, match.right].find((item) => item.id === winnerId)
  if (!winner) throw new Error('胜者必须来自当前对决。')
  const loser = winner.id === match.left.id ? match.right : match.left
  const nextWinners = [...state.roundWinners, winner]
  const nextRecords = [
    ...state.records,
    {
      round: state.roundNumber,
      match: state.matchIndex + 1,
      winner,
      loser,
    },
  ]
  const nextHistory = [...state.history, snapshot(state)]
  const isLastMatch = state.matchIndex + 1 >= getRoundMatchCount(state)
  const updatedAt = now()

  if (!isLastMatch) {
    return {
      ...state,
      matchIndex: state.matchIndex + 1,
      roundWinners: nextWinners,
      records: nextRecords,
      choiceCount: state.choiceCount + 1,
      history: nextHistory,
      updatedAt,
    }
  }

  const bye = getBye(state)
  const nextRound = bye ? [...nextWinners, bye] : nextWinners
  const complete = nextRound.length === 1
  return {
    ...state,
    currentRound: nextRound,
    roundNumber: complete ? state.roundNumber : state.roundNumber + 1,
    matchIndex: 0,
    roundWinners: [],
    records: nextRecords,
    choiceCount: state.choiceCount + 1,
    history: nextHistory,
    status: complete ? 'complete' : 'playing',
    updatedAt,
  }
}

export function undoLastChoice(state: TournamentState): TournamentState {
  const previous = state.history[state.history.length - 1]
  if (!previous) return state
  return {
    ...state,
    ...previous,
    history: state.history.slice(0, -1),
    updatedAt: now(),
  }
}

export function getWinner(state: TournamentState): TestItem | null {
  if (state.status !== 'complete') return null
  return state.currentRound[0] ?? null
}

export function getRemainingCount(state: TournamentState): number {
  if (state.status === 'complete') return state.currentRound.length
  return Math.max(0, state.currentRound.length - state.matchIndex)
}

export function getOverallProgress(state: TournamentState): number {
  const totalChoices = Math.max(0, state.initialCount - 1)
  if (totalChoices === 0) return state.status === 'complete' ? 1 : 0
  return Math.min(1, state.choiceCount / totalChoices)
}
