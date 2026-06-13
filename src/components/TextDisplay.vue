<script setup lang="ts">
import { computed } from 'vue'
import type { CharState } from '../types'

interface LineChar extends CharState { globalIndex: number }

const props = defineProps<{
  chars: CharState[]
}>()

/** 按 \n 切分段，每段含原文行 + 用户输入行 */
interface Segment {
  type: string
  hasError: boolean
  isDone: boolean
  targetChars: LineChar[]
  inputChars: LineChar[]
}

const segments = computed<Segment[]>(() => {
  const result: Segment[] = []
  let current: LineChar[] = []
  let globalIdx = 0
  for (const c of props.chars) {
    if (c.char === '\n') {
      result.push(buildSegment(current, globalIdx))
      current = []
    } else {
      current.push({ ...c, globalIndex: globalIdx })
      globalIdx++
    }
  }
  if (current.length > 0) result.push(buildSegment(current, globalIdx))
  return result
})

function buildSegment(chars: LineChar[], startIdx: number): Segment {
  const segType = chars[0]?.segmentType || 'text'
  const hasError = segType === 'number' && chars.some(c => c.rawStatus === 'wrong')
  const allDone = chars.every(c => c.rawStatus !== 'pending')
  return {
    type: segType,
    hasError,
    isDone: allDone,
    targetChars: chars,
    inputChars: chars.map(c => ({
      ...c,
      status: c.rawStatus,
      char: c.input || (c.rawStatus === 'pending' ? '' : c.char),
    })),
  }
}

/** 全局光标位置 */
const cursorGlobalIndex = computed(() => {
  let vi = 0
  for (const c of props.chars) {
    if (c.char === '\n') continue
    if (c.rawStatus === 'pending') return vi
    vi++
  }
  return vi
})
</script>

<template>
  <div class="text-display">
    <div
      v-for="(seg, si) in segments"
      :key="si"
      class="segment"
      :class="{ 'seg-error': seg.hasError, 'seg-done': seg.isDone }"
    >
      <!-- 原文行 -->
      <div class="target-row">
        <span
          v-for="(c, j) in seg.targetChars"
          :key="j"
          class="char"
          :class="[c.rawStatus, { cursor: c.globalIndex === cursorGlobalIndex }]"
        >{{ c.char }}</span>
      </div>
      <!-- 用户输入行 -->
      <div class="input-row">
        <span
          v-for="(c, j) in seg.inputChars"
          :key="j"
          class="input-char"
          :class="c.rawStatus"
        >{{ c.char || ' ' }}</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.text-display {
  font-size: 28px;
  font-family: "Courier New", "SimSun", "Microsoft YaHei", monospace;
  line-height: 1.6;
  letter-spacing: 2px;
  padding: 8px 0;
  min-height: 200px;
  height: 100%;
}
.segment {
  padding: 4px 0;
  border-radius: 4px;
  margin-bottom: 6px;
}
.segment.seg-error {
  background: rgba(255, 68, 68, 0.06);
  outline: 1px solid rgba(255, 68, 68, 0.2);
  outline-offset: 2px;
}
.segment.seg-done {
  opacity: 0.5;
}
.target-row {
  min-height: 1.4em;
  margin-bottom: 2px;
}
.input-row {
  min-height: 1.4em;
}
.char {
  transition: color 0.08s;
}
.char.correct { color: #666; }
.char.wrong { color: #ff4444; }
.char.pending { color: #555; }
.char.cursor {
  border-bottom: 3px solid rgba(255,255,255,0.5);
  animation: blink 1s step-end infinite;
}
.input-char { transition: color 0.08s; }
.input-char.correct { color: #aaa; }
.input-char.wrong { color: #ff4444; text-decoration: underline; text-underline-offset: 4px; }
.input-char.pending { color: transparent; }
@keyframes blink { 50% { border-color: transparent; } }
</style>
