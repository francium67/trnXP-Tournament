import { getCustomTest } from '../storage/customTestStorage'
import type { TestDefinition } from '../types/test'
import { getDefaultTest } from './defaultTests'

export function getTestById(id: string): TestDefinition | undefined {
  return getDefaultTest(id) ?? getCustomTest(id)
}
