import { describe, expect, it } from 'vitest'
import type { TestDefinition } from '../types/test'
import type { TournamentState } from '../types/tournament'
import { createItems } from '../utils/id'
import {
  chooseWinner,
  createTournament,
  getBye,
  getCurrentMatch,
  getWinner,
  undoLastChoice,
} from './tournament'

function makeTest(count: number): TestDefinition {
  return {
    id: `test-${count}`,
    title: `${count} items`,
    items: createItems(Array.from({ length: count }, (_, index) => `Item ${index + 1}`)),
    version: 1,
    source: 'built-in',
  }
}

function finish(initial: TournamentState, side: 'left' | 'right'): TournamentState {
  let state = initial
  let guard = 0
  while (state.status === 'playing') {
    const match = getCurrentMatch(state)
    if (!match) throw new Error('Expected an active match')
    state = chooseWinner(state, side === 'left' ? match.left.id : match.right.id)
    guard += 1
    if (guard > 1000) throw new Error('Tournament did not finish')
  }
  return state
}

describe('tournament engine', () => {
  it('completes a two-item tournament in one choice', () => {
    const test = makeTest(2)
    const state = createTournament(test)
    const match = getCurrentMatch(state)!
    const complete = chooseWinner(state, match.left.id)
    expect(complete.status).toBe('complete')
    expect(getWinner(complete)?.text).toBe('Item 1')
    expect(complete.choiceCount).toBe(1)
  })

  it('handles three items and gives the last item a bye', () => {
    const state = createTournament(makeTest(3))
    expect(getBye(state)?.text).toBe('Item 3')
    const complete = finish(state, 'left')
    expect(complete.status).toBe('complete')
    expect(complete.choiceCount).toBe(2)
    expect(getWinner(complete)?.text).toBe('Item 1')
  })

  it('handles four items', () => {
    const complete = finish(createTournament(makeTest(4)), 'left')
    expect(complete.choiceCount).toBe(3)
    expect(complete.records).toHaveLength(3)
    expect(getWinner(complete)?.text).toBe('Item 1')
  })

  it('handles five items across multiple odd rounds', () => {
    const complete = finish(createTournament(makeTest(5)), 'left')
    expect(complete.choiceCount).toBe(4)
    expect(complete.records).toHaveLength(4)
    expect(getWinner(complete)).not.toBeNull()
  })

  it('always choosing left produces one winner', () => {
    const complete = finish(createTournament(makeTest(17)), 'left')
    expect(complete.status).toBe('complete')
    expect(complete.currentRound).toHaveLength(1)
    expect(complete.choiceCount).toBe(16)
  })

  it('always choosing right produces one winner', () => {
    const complete = finish(createTournament(makeTest(17)), 'right')
    expect(complete.status).toBe('complete')
    expect(complete.currentRound).toHaveLength(1)
    expect(complete.choiceCount).toBe(16)
  })

  it('undo restores the complete previous state and match', () => {
    const initial = createTournament(makeTest(5))
    const firstMatch = getCurrentMatch(initial)!
    const afterChoice = chooseWinner(initial, firstMatch.right.id)
    const restored = undoLastChoice(afterChoice)
    expect(restored.currentRound).toEqual(initial.currentRound)
    expect(restored.roundNumber).toBe(initial.roundNumber)
    expect(restored.matchIndex).toBe(initial.matchIndex)
    expect(restored.records).toEqual([])
    expect(restored.choiceCount).toBe(0)
    expect(restored.history).toEqual([])
    expect(getCurrentMatch(restored)).toEqual(firstMatch)
  })

  it('supports zero and one item without crashing', () => {
    const empty = createTournament(makeTest(0))
    const single = createTournament(makeTest(1))
    expect(empty.status).toBe('invalid')
    expect(getCurrentMatch(empty)).toBeNull()
    expect(single.status).toBe('complete')
    expect(getWinner(single)?.text).toBe('Item 1')
  })

  it('runs a large arbitrary tournament and eliminates exactly n - 1 items', () => {
    const complete = finish(createTournament(makeTest(256)), 'right')
    expect(complete.currentRound).toHaveLength(1)
    expect(complete.choiceCount).toBe(255)
    expect(complete.records).toHaveLength(255)
  })
})
