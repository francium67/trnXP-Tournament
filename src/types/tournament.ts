import type { TestItem } from './test'

export interface Match {
  round: number
  match: number
  left: TestItem
  right: TestItem
}

export interface SelectionRecord {
  round: number
  match: number
  winner: TestItem
  loser: TestItem
}

export interface TournamentSnapshot {
  currentRound: TestItem[]
  roundNumber: number
  matchIndex: number
  roundWinners: TestItem[]
  records: SelectionRecord[]
  choiceCount: number
  status: TournamentStatus
}

export type TournamentStatus = 'playing' | 'complete' | 'invalid'

export interface TournamentState extends TournamentSnapshot {
  testId: string
  testVersion: number
  testTitle: string
  initialCount: number
  randomized: boolean
  history: TournamentSnapshot[]
  startedAt: string
  updatedAt: string
}

export interface SavedProgress {
  schemaVersion: 1
  testId: string
  testVersion: number
  state: TournamentState
}
