/**
 * 评                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    评分引擎 — 逐字符比对 + 整串惩罚规则
 *
 * 规则：
 * 1. 汉字、数字、字母、符号均计为 1 字符
 * 2. 逐字符比对，一个字符不对 → 该字符错
 * 3. 对于整段文本：按"串"切分后，串内任一字符错 → 整串的字符全判错
 *    （适用于姓名、金额、卡号、证件号等完整性要求高的场景）
 */

import type { CharState, TestResult } from '../types'

/**
 * 将原文按"串"切分，以换行为分隔。
 * 例如："张三\n6222021234567890\n北京市朝阳区" → ["张三", "6222021234567890", "北京市朝阳区"]
 */
export function splitSegments(text: string): string[] {
  return text
    .split('\n')
    .map(s => s.trim())
    .filter(s => s.length > 0)
}

/**
 * 逐字符比对，应用整串惩罚规则。
 * 返回 CharState 数组（含 status 和录入值）。
 */
export function compareChars(
  original: string,
  input: string
): CharState[] {
  const origChars = [...original]   // 正确处理中文等多字节字符
  const inputChars = [...input]
  const segments = splitSegments(original)
  const result: CharState[] = []

  // 先建立每个字符属于哪个段
  const charSegments = buildCharSegmentMap(original, segments)

  // 逐字符比对
  let origPos = 0
  for (const seg of segments) {
    const segLen = [...seg].length
    // 检查该段内是否有错误字符
    let segHasError = false
    const segStates: CharState[] = []

    for (let i = 0; i < segLen; i++) {
      const orig = origChars[origPos + i]
      const inp = inputChars[origPos + i] || ''
      const isCorrect = inp === orig
      if (!isCorrect) segHasError = true
      segStates.push({ char: orig, status: inp === '' ? 'pending' : isCorrect ? 'correct' : 'wrong', input: inp })
    }

    // 整串惩罚：段内任一字符错 → 整段全判 wrong
    if (segHasError) {
      for (const s of segStates) {
        if (s.status === 'pending') {
          // 未录入的保留 pending（用户还没打到这里）
          result.push(s)
        } else {
          result.push({ ...s, status: 'wrong' })
        }
      }
    } else {
      result.push(...segStates)
    }

    origPos += segLen
  }

  // 处理多录入的字符（超过原文长度）
  for (let i = origPos; i < inputChars.length; i++) {
    result.push({ char: '', status: 'wrong', input: inputChars[i] })
  }

  return result
}

/** 建立每个字符到其所在段的映射 */
function buildCharSegmentMap(original: string, segments: string[]): number[] {
  const allChars = [...original]
  const map: number[] = new Array(allChars.length).fill(-1)
  let pos = 0
  for (let si = 0; si < segments.length; si++) {
    const segChars = [...segments[si]]
    for (let ci = 0; ci < segChars.length; ci++) {
      map[pos++] = si
    }
  }
  return map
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
  const totalChars = chars.length
  const correctChars = chars.filter(c => c.status === 'correct').length
  const wrongChars = chars.filter(c => c.status === 'wrong').length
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
