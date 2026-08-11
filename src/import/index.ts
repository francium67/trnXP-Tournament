import type { TestDefinition } from '../types/test'
import { jsonImporter } from './jsonImporter'
import { textImporter } from './textImporter'
import { ImportError, type ImportOptions, type TestImporter } from './types'

export const importers: TestImporter[] = [jsonImporter, textImporter]

export function importTest(input: string, options?: ImportOptions): TestDefinition {
  const importer = importers.find((candidate) => candidate.canParse(input))
  if (!importer) throw new ImportError('没有找到可以读取这段内容的导入方式。')
  return importer.parse(input, options)
}

export { ImportError } from './types'
export { toJsonV1 } from './jsonImporter'
