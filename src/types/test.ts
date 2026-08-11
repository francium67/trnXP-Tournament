export interface TestItem {
  id: string
  text: string
}

export interface TestDefinition {
  id: string
  title: string
  description?: string
  items: TestItem[]
  version: number
  source: 'built-in' | 'custom'
  shareId?: string
  createdAt?: string
  updatedAt?: string
}

export interface JsonTestV1 {
  version: 1
  title: string
  items: string[]
}
