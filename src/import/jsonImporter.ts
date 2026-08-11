import type { JsonTestV1, TestDefinition } from '../types/test'
import { createCustomTestId, createItems } from '../utils/id'
import { ImportError, type TestImporter } from './types'

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

export const jsonImporter: TestImporter = {
  id: 'json-v1',
  canParse(input) {
    return input.trim().startsWith('{')
  },
  parse(input, options) {
    let value: unknown
    try {
      value = JSON.parse(input)
    } catch {
      throw new ImportError('JSON 格式不正确，请检查括号、引号和逗号。')
    }
    if (!isRecord(value)) throw new ImportError('JSON 顶层必须是一个对象。')
    if (value.version !== 1) throw new ImportError('目前只支持 JSON v1 格式。')
    if (!Array.isArray(value.items) || !value.items.every((item) => typeof item === 'string')) {
      throw new ImportError('items 必须是字符串数组。')
    }
    const fallbackTitle = typeof value.title === 'string' ? value.title.trim() : ''
    const title = options?.title?.trim() || fallbackTitle
    if (!title) throw new ImportError('测试名称不能为空。')
    const items = createItems(value.items)
    if (items.length < 2) throw new ImportError('至少需要 2 个不重复的有效选项。')
    const timestamp = new Date().toISOString()
    return {
      id: createCustomTestId(title),
      title,
      items,
      version: 1,
      source: 'custom',
      createdAt: timestamp,
      updatedAt: timestamp,
    }
  },
}

export function toJsonV1(test: TestDefinition): JsonTestV1 {
  return {
    version: 1,
    title: test.title,
    items: test.items.map((item) => item.text),
  }
}
