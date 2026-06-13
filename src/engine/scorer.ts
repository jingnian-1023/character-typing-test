/**
 * 字符录入评测引擎
 *
 * 规则：
 * 1. 汉字、数字、字母、符号均计为 1 字符
 * 2. 逐字符比对，一个字符不对 → 该字符错
 * 3. 对于整段文本：按"串"切分后，串内任一字符错 → 整串的字符全判错
 *    （适用于姓名、金额、卡号、证件号等完整性要求高的场景）
 * 4. 换行符仅作显示分隔，不计入录入字符
 */

import type { CharState, TestResult } from '../types'

/**
 * 在用户输入中自动插入换行符，使其与原文对齐。
 * 原文 "张三\n622\n..."
 * 输入 "张三"   → "张三"           (还没到第一个\n)
 * 输入 "张三6"  → "张三\n6"        (自动补入\n)
 * 输入 "张三622"→ "张三\n622"
 */
function alignInput(original: string, input: string): string {
  const origChars = [...original]
  const inputChars = [...input]
  const result: string[] = []
  let inputIdx = 0

  for (const orig of origChars) {
    if (orig === '\n') {
      result.push('\n')
    } else if (inputIdx < inputChars.length) {
      result.push(inputChars[inputIdx])
      inputIdx++
    } else {
      break  // 用户还没打到这里
    }
  }
  // 用户多打的部分（超过原文长度）
  for (let i = inputIdx; i < inputChars.length; i++) {
    result.push(inputChars[i])
  }
  return result.join('')
}

/**
 * 逐字符比对，应用整串惩罚规则。
 * 返回 CharState 数组（含 status 和录入值）。
 */
export function compareChars(
  original: string,
  input: string
): CharState[] {
  const normalized = alignInput(original, input)
  const origChars = [...original]   // 正确处理中文等多字节字符
  const inputChars = [...normalized]
  const result: CharState[] = []

  // ===== 阶段1：逐字符比对 =====
  for (let i = 0; i < origChars.length; i++) {
    const orig = origChars[i]
    const inp = inputChars[i] || ''
    result.push({
      char: orig,
      status: inp === '' ? 'pending' : inp === orig ? 'correct' : 'wrong',
      input: inp,
    })
  }

  // ===== 阶段2：整串惩罚 =====
  // 段边界 = 换行符位置（换行符本身不参与惩罚判断）
  let segStart = 0
  for (let i = 0; i <= origChars.length; i++) {
    const isBoundary = i === origChars.length || origChars[i] === '\n'

    if (isBoundary) {
      // 段范围 [segStart, i)，不包含边界处的换行符
      const segHasError = result
        .slice(segStart, i)
        .some(c => c.char !== '\n' && c.status === 'wrong')

      if (segHasError) {
        for (let j = segStart; j < i; j++) {
          if (result[j].status !== 'pending' && result[j].char !== '\n') {
            result[j] = { ...result[j], status: 'wrong' }
          }
        }
      }
      segStart = i + 1  // 跳过换行符开始下一段
    }
  }

  // ===== 阶段3：多录入的字符（超过原文长度） =====
  for (let i = origChars.length; i < inputChars.length; i++) {
    result.push({ char: '', status: 'wrong', input: inputChars[i] })
  }

  return result
}

/** 计算最终得分 */
export function calculateResult(
  questionName: string,
  questionText: string,
  input: string,
  timeLimit: number,
  elapsed: number
): TestResult {
  const chars = compareChars(questionText, input)
  // 不计换行符的字符数
  const visibleChars = chars.filter(c => c.char !== '\n')
  const totalChars = visibleChars.length
  const correctChars = visibleChars.filter(c => c.status === 'correct').length
  const wrongChars = visibleChars.filter(c => c.status === 'wrong').length
  const accuracy = totalChars > 0 ? Math.round((correctChars / totalChars) * 100) : 0
  const elapsedSec = Math.max(1, elapsed) // 至少使用1秒
  const typingSpeed = Math.round((input.length / elapsedSec) * 10) / 10
  const speedScore = Math.round(correctChars * typingSpeed)

  return {
    questionName,
    totalChars,
    correctChars,
    wrongChars,
    accuracy,
    speedScore,
    typingSpeed,
    elapsed: elapsedSec,
    chars,
    completedAt: new Date().toISOString()
  }
}
