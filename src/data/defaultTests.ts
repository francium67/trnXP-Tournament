import type { TestDefinition } from '../types/test'
import { createItems } from '../utils/id'

const rightXpWords = [
  '轻浮役', '重力系', '小太阳', '冰山', '傲娇', '直球', '高傲', '娇纵',
  '黑切白', '白切黑', '天然呆', '三无', '心机', '嘴毒', '病弱', '身强体壮',
  '美人', '糙汉', '失眠症', '嗜睡', '中二病', '电波', '恋旧', '喜新厌旧',
  '黏人', '回避', '温和', '无情', '冷脸萌', '热脸骚', '成熟', '幼稚',
  '高情商', '低情商', 'S', 'M', '自私', '无私', '隐忍', '放纵',
  '自恋', '自卑', '绿茶', '海王', '颜控', '醋精', '霸总', '暴君',
]

const leftXpWords = [
  '轻浮役', '重力系', '小太阳', '冰山', '傲娇', '直球', '高傲', '娇纵',
  '黑切白', '白切黑', '天然呆', '三无', '心机', '嘴毒', '病弱', '身强体壮',
  '美人', '糙汉', '失眠症', '嗜睡', '中二病', '电波', '恋旧', '喜新厌旧',
  '黏人', '回避', '温和', '无情', '冷脸萌', '热脸骚', '成熟', '幼稚',
  '高情商', '低情商', 'S', 'M', '自私', '无私', '隐忍', '放纵',
  '自恋', '自卑', '绿茶', '海王', '颜控', '醋精', '霸总', '暴君',
]

export const defaultTests: TestDefinition[] = [
  {
    id: 'right-xp',
    title: '同人女右位 XP 二选一',
    description: '在 48 个右位属性中，一轮轮留下最戳你的那个。',
    items: createItems(rightXpWords),
    version: 1,
    source: 'built-in',
  },
  {
    id: 'left-xp',
    title: '同人女左位 XP 二选一',
    description: '在 48 个左位属性中，一轮轮留下最戳你的那个。',
    items: createItems(leftXpWords),
    version: 1,
    source: 'built-in',
  },
]

export function getDefaultTest(id: string): TestDefinition | undefined {
  return defaultTests.find((test) => test.id === id)
}
