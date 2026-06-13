/** 字符录入测试系统 — 类型定义 */

export interface Question {
  id: string
  name: string
  category: 'chinese' | 'digit' | 'mixed'
  text: string           // 原文（含换行/空格表示段落分隔）
  charCount: number       // 总字符数
}

export type PageView = 'start' | 'typing' | 'result'

export type CharStatus = 'pending' | 'correct' | 'wrong'

export interface CharState {
  char: string
  status: CharStatus
  input: string           // 录入的字符（空=未录入）
}

export interface TestState {
  question: Question | null
  timeLimit: number       // 秒
  remaining: number       // 秒
  chars: CharState[]       // 原文逐字状态
  cursorIndex: number     // 当前录入位置
  started: boolean
  submitted: boolean
}

export interface TestResult {
  questionName: string
  totalChars: number
  correctChars: number
  wrongChars: number
  accuracy: number        // 百分比
  speedScore: number      // 速度得分
  typingSpeed: number     // 字符/秒
  elapsed: number         // 实际用时（秒）
  chars: CharState[]      // 用于错题回顾
  completedAt: string
}

export interface LoginInfo {
  tellerId: string
  name: string
  branchId: string
}
