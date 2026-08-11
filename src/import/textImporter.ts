import { createCustomTestId, createItems } from '../utils/id'
import { ImportError, type TestImporter } from './types'

export const textImporter: TestImporter = {
  id: 'plain-text',
  canParse(input) {
    return input.trim().length > 0
  },
  parse(input, options) {
    const lines = input.split(/\r?\n/).map((line) => line.trim()).filter(Boolean)
    const suppliedTitle = options?.title?.trim()
    const title = suppliedTitle || lines.shift() || ''
    const items = createItems(lines)
    if (!title) throw new ImportError('请填写测试名称，或把名称放在文本第一行。')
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
