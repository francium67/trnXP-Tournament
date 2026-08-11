import type { TestDefinition } from '../types/test'

export interface ImportOptions {
  title?: string
}

export interface TestImporter {
  id: string
  canParse(input: string): boolean
  parse(input: string, options?: ImportOptions): TestDefinition
}

export class ImportError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'ImportError'
  }
}
