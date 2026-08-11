import type { TestDefinition } from '../types/test'
import { readJson, removeStored, writeJson } from './safeStorage'

const KEY = 'xp-tournament:custom-tests:v1'

function isTestDefinition(value: unknown): value is TestDefinition {
  if (typeof value !== 'object' || value === null) return false
  const test = value as Partial<TestDefinition>
  return (
    typeof test.id === 'string' &&
    typeof test.title === 'string' &&
    typeof test.version === 'number' &&
    test.source === 'custom' &&
    Array.isArray(test.items) &&
    test.items.every(
      (item) =>
        typeof item === 'object' &&
        item !== null &&
        typeof (item as { id?: unknown }).id === 'string' &&
        typeof (item as { text?: unknown }).text === 'string',
    )
  )
}

export function getCustomTests(): TestDefinition[] {
  const saved = readJson<unknown>(KEY)
  if (!Array.isArray(saved)) return []
  return saved.filter(isTestDefinition)
}

export function getCustomTest(id: string): TestDefinition | undefined {
  return getCustomTests().find((test) => test.id === id)
}

export function saveCustomTest(test: TestDefinition): boolean {
  const tests = getCustomTests()
  const index = tests.findIndex((candidate) => candidate.id === test.id)
  if (index >= 0) tests[index] = test
  else tests.push(test)
  return writeJson(KEY, tests)
}

export function deleteCustomTest(id: string): boolean {
  return writeJson(KEY, getCustomTests().filter((test) => test.id !== id))
}

export function clearCustomTests(): void {
  removeStored(KEY)
}
