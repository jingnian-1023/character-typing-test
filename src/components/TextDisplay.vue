<script setup lang="ts">
import { computed } from 'vue'
import type { CharState } from '../types'

interface LineChar extends CharState {
  globalIndex: number
}

const props = defineProps<{
  chars: CharState[]
}>()

/** 将 chars 按 '\n' 切分为行，每行不含换行符，并附加全局可见索引 */
const lines = computed(() => {
  const result: { chars: LineChar[] }[] = []
  let currentLine: LineChar[] = []
  let globalIdx = 0
  for (const c of props.chars) {
    if (c.char === '\n') {
      result.push({ chars: currentLine })
      currentLine = []
    } else {
      currentLine.push({ ...c, globalIndex: globalIdx })
      globalIdx++
    }
  }
  if (currentLine.length > 0) {
    result.push({ chars: currentLine })
  }
  return result
})

/** 全局 cursor 位置（首个 pending 字符的索引，跳过换行符） */
const cursorGlobalIndex = computed(() => {
  let visibleIdx = 0
  for (let i = 0; i < props.chars.length; i++) {
    if (props.chars[i].char === '\n') continue
    if (props.chars[i].status === 'pending') return visibleIdx
    visibleIdx++
  }
  return visibleIdx
})
</script>

<template>
  <div class="text-display">
    <div
      v-for="(line, li) in lines"
      :key="li"
      class="text-line"
    >
      <span
        v-for="(c, j) in line.chars"
        :key="j"
        class="char"
        :class="[c.status, { cursor: c.globalIndex === cursorGlobalIndex }]"
      >{{ c.char }}</span>
    </div>
  </div>
</template>

<style scoped>
.text-display {
  background: transparent;
  padding: 12px 0;
  font-size: 30px;
  font-family: "Courier New", "SimSun", "Microsoft YaHei", monospace;
  line-height: 2.0;
  letter-spacing: 3px;
  min-height: 200px;
  height: 100%;
}
.text-line { min-height: 2em; }
.char { transition: color 0.08s; }
.char.correct { color: #e8e8e8; }
.char.wrong { color: #ff4444; text-decoration: underline; text-underline-offset: 5px; }
.char.pending { color: #555; }
.char.cursor {
  border-bottom: 3px solid rgba(255,255,255,0.5);
  animation: blink 1s step-end infinite;
}
@keyframes blink { 50% { border-color: transparent; } }
</style>
