/** 字符录入测试系统 — 类型定义 */

export type SegmentType = 'text' | 'number'

export interface Question {
  id: string
  name: string
  category: 'chinese' | 'digit' | 'mixed'
  text: string
  segments: SegmentType[]   // 每段类型（与 \n 分隔的段一一对应）
  charCount: number
}

export type PageView = 'start' | 'typing' | 'result'

export type CharStatus = 'pending' | 'correct' | 'wrong'

export interface CharState {
  char: string
  status: CharStatus        // 评分用（number 段整串惩罚后全 wrong）
  rawStatus: CharStatus     // 显示用（保留逐字原始比对结果）
  input: string
  segmentType?: SegmentType
}

export interface TestState {
  question: Question | null
  timeLimit: number
  remaining: number
  chars: CharState[]
  cursorIndex: number
  started: boolean
  submitted: boolean
}

export interface TestResult {
  questionName: string
  totalChars: number
  correctChars: number
  wrongChars: number
  accuracy: number
  speedScore: number
  typingSpeed: number
  elapsed: number
  chars: CharState[]
  completedAt: string
}

export interface LoginInfo {
  tellerId: string
  name: string
  branchId: string
}
