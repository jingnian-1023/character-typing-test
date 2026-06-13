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
      v-for="line in lines"
      :key="line.index"
      class="text-line"
    >
      <span
        v-for="(c, j) in line.chars"
        :key="j"
        class="char"
        :class="[c.status, { cursor: (c as any)._globalIndex === cursorGlobalIndex }]"
      >{{ c.char }}</span>
    </div>
  </div>
</template>

<style scoped>
.text-display {
  background: #fafbfc;
  border: 2px solid #d0d7de;
  border-radius: 10px;
  padding: 24px 28px;
  font-size: 28px;
  font-family: "Courier New", "SimSun", "Microsoft YaHei", monospace;
  line-height: 2.2;
  letter-spacing: 2px;
  min-height: 200px;
  height: 100%;
}
.text-line {
  min-height: 1.5em;
}
.char {
  transition: color 0.1s, background 0.1s;
}
.char.correct { color: #111; }
.char.wrong { color: var(--danger); background: #ffebee; border-radius: 3px; }
.char.pending { color: #999; }
.char.cursor {
  border-bottom: 3px solid var(--primary);
  animation: blink 1s step-end infinite;
}
@keyframes blink { 50% { border-color: transparent; } }
</style>
