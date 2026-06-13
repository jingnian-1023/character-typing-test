/**
 * 字符录入评测引擎 — 分段差异化评分
 *
 * 文字段(text): 逐字独立判对错，不执行整串惩罚
 * 数字段(number): 段内任一错 → 整段 status 全 wrong（评分用）
 *                 BUT rawStatus 保留原始比对（显示用，单个错位标红）
 */
import type { CharState, TestResult, SegmentType } from '../types'

/** 对齐 input 与 original（自动插入 \n） */
function alignInput(original: string, input: string): string {
  const origChars = [...original]
  const inputChars = [...input]
  const result: string[] = []
  let inputIdx = 0
  for (const orig of origChars) {
    if (orig === '\n') { result.push('\n') }
    else if (inputIdx < inputChars.length) { result.push(inputChars[inputIdx]); inputIdx++ }
    else { break }
  }
  for (let i = inputIdx; i < inputChars.length; i++) result.push(inputChars[i])
  return result.join('')
}

/** 获取每个非换行字符对应的段索引 */
function buildSegmentMap(original: string, segments: SegmentType[]): (number | null)[] {
  const origChars = [...original]
  const map: (number | null)[] = new Array(origChars.length).fill(null)
  let segIdx = 0
  let charBeforeNewline = false
  for (let i = 0; i < origChars.length; i++) {
    if (origChars[i] === '\n') {
      if (charBeforeNewline) segIdx++
      charBeforeNewline = false
    } else {
      map[i] = segIdx < segments.length ? segIdx : null
      charBeforeNewline = true
    }
  }
  return map
}

/**
 * 逐字符比对 + 分段差异化整串惩罚
 * @param original    原文（含 \n 分隔符）
 * @param input       用户输入（不含 \n）
 * @param segments    每段类型（text/number），与 \n 分隔的段一一对应
 */
export function compareChars(
  original: string,
  input: string,
  segments?: SegmentType[]
): CharState[] {
  const normalized = alignInput(original, input)
  const origChars = [...original]
  const inputChars = [...normalized]
  const segMap = segments ? buildSegmentMap(original, segments) : null
  const result: CharState[] = []

  // ===== 阶段1：逐字符比对（全部保留 rawStatus） =====
  for (let i = 0; i < origChars.length; i++) {
    const orig = origChars[i]
    const inp = inputChars[i] || ''
    const raw: CharState['rawStatus'] = inp === '' ? 'pending' : inp === orig ? 'correct' : 'wrong'
    result.push({
      char: orig,
      status: raw,
      rawStatus: raw,
      input: inp,
      segmentType: segMap ? (segMap[i] !== null ? segments[segMap[i]] : undefined) : undefined,
    })
  }

  // ===== 阶段2：数字段整串惩罚（文字段跳过） =====
  let segStart = 0
  for (let i = 0; i <= origChars.length; i++) {
    const isBoundary = i === origChars.length || origChars[i] === '\n'
    if (isBoundary) {
      const visibleChars = result.slice(segStart, i).filter(c => c.char !== '\n')
      const segType = segMap ? segMap[segStart] : null
      const isNumberSegment = segType !== null && segments && segments[segType] === 'number'

      if (isNumberSegment) {
        const hasError = visibleChars.some(c => c.rawStatus === 'wrong')
        if (hasError) {
          for (let j = segStart; j < i; j++) {
            if (result[j].status !== 'pending' && result[j].char !== '\n') {
              result[j] = { ...result[j], status: 'wrong' }  // 评分用：全 wrong
            }
          }
        }
      }
      // 文字段：status === rawStatus，不做额外惩罚
      segStart = i + 1
    }
  }

  // ===== 阶段3：多录入的字符 =====
  for (let i = origChars.length; i < inputChars.length; i++) {
    result.push({ char: '', status: 'wrong', rawStatus: 'wrong', input: inputChars[i] })
  }

  return result
}

export function calculateResult(
  questionName: string,
  questionText: string,
  input: string,
  timeLimit: number,
  elapsed: number,
  segments?: SegmentType[]
): TestResult {
  const chars = compareChars(questionText, input, segments)
  const visibleChars = chars.filter(c => c.char !== '\n')
  const totalChars = visibleChars.length
  const correctChars = visibleChars.filter(c => c.status === 'correct').length
  const wrongChars = visibleChars.filter(c => c.status === 'wrong').length
  const accuracy = totalChars > 0 ? Math.round((correctChars / totalChars) * 100) : 0
  const elapsedSec = Math.max(1, elapsed)
  const typingSpeed = Math.round((input.length / elapsedSec) * 10) / 10
  const speedScore = Math.round(correctChars * typingSpeed)
  return {
    questionName, totalChars, correctChars, wrongChars, accuracy,
    speedScore, typingSpeed, elapsed: elapsedSec, chars,
    completedAt: new Date().toISOString()
  }
}
