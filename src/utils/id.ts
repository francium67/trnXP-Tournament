import type { TestItem } from '../types/test'

function hash(input: string): string {
  let value = 2166136261
  for (let index = 0; index < input.length; index += 1) {
    value ^= input.charCodeAt(index)
    value = Math.imul(value, 16777619)
  }
  return (value >>> 0).toString(36)
}

export function createItems(lines: string[]): TestItem[] {
  const seen = new Set<string>()
  return lines
    .map((line) => line.trim())
    .filter((line) => {
      if (!line || seen.has(line)) return false
      seen.add(line)
      return true
    })
    .map((text, index) => ({
      id: `item-${hash(`${index}:${text}`)}`,
      text,
    }))
}

export function createCustomTestId(title: string): string {
  const token = globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random()}`
  return `custom-${hash(`${title}:${token}`)}`
}

export function safeFileName(title: string): string {
  const cleaned = title.trim().replace(/[\\/:*?"<>|]+/g, '-').replace(/\s+/g, '-')
  return cleaned || 'xp-test'
}
