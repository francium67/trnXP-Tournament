import { describe, expect, it } from 'vitest'
import { importTest, ImportError, toJsonV1 } from '.'

describe('import adapters', () => {
  it('imports plain text with the first line as title', () => {
    const test = importTest('我的测试\nA\nB\nA\n\nC')
    expect(test.title).toBe('我的测试')
    expect(test.items.map((item) => item.text)).toEqual(['A', 'B', 'C'])
  })

  it('imports JSON v1 and exports the compatible shape', () => {
    const test = importTest(JSON.stringify({ version: 1, title: 'JSON 测试', items: ['A', 'B'] }))
    expect(toJsonV1(test)).toEqual({ version: 1, title: 'JSON 测试', items: ['A', 'B'] })
  })

  it('rejects unknown JSON versions', () => {
    expect(() => importTest('{"version":2,"title":"x","items":["A","B"]}')).toThrow(ImportError)
  })

  it('rejects fewer than two effective items', () => {
    expect(() => importTest('标题\nA\nA')).toThrow('至少需要 2 个')
  })
})
