<script setup lang="ts">
import type { CharState } from '../types'

defineProps<{
  chars: CharState[]
}>()
</script>

<template>
  <div class="text-display">
    <span
      v-for="(c, i) in chars"
      :key="i"
      class="char"
      :class="c.status"
    >{{ c.char }}</span>
  </div>
</template>

<style scoped>
.text-display {
  background: #fffef5;
  border: 2px solid var(--border);
  border-radius: 8px;
  padding: 20px 24px;
  font-size: 22px;
  line-height: 2.2;
  letter-spacing: 4px;
  font-family: "SimSun", "Microsoft YaHei", monospace;
  min-height: 160px;
  max-height: 50vh;
  overflow-y: auto;
  white-space: pre-wrap;
  word-break: break-all;
}
.char {
  transition: color 0.1s;
}
.char.correct { color: #000; }
.char.wrong { color: var(--danger); background: #ffebee; border-radius: 2px; }
.char.pending { color: #bbb; }
</style>
