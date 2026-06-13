<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import type { Question, TestResult } from '../types'
import { compareChars, calculateResult } from '../engine/scorer'
import TimerBar from './TimerBar.vue'
import TextDisplay from './TextDisplay.vue'
import InputArea from './InputArea.vue'

const props = defineProps<{
  question: Question
  timeLimit: number
}>()

const emit = defineEmits<{
  (e: 'finish', result: TestResult): void
}>()

const inputText = ref('')
const remaining = ref(props.timeLimit)
const startTime = Date.now()
const now = ref(Date.now())
let timer: ReturnType<typeof setInterval> | null = null

const chars = computed(() => compareChars(props.question.text, inputText.value))
const visibleChars = computed(() => chars.value.filter(c => c.char !== '\n'))
const correctCount = computed(() => visibleChars.value.filter(c => c.status === 'correct').length)
const totalCount = computed(() => visibleChars.value.length)
const accuracy = computed(() => totalCount.value > 0 ? Math.round((correctCount.value / totalCount.value) * 100) : 0)
const elapsed = computed(() => Math.max(1, Math.round((now.value - startTime) / 1000)))
const cps = computed(() => Math.round((inputText.value.length / elapsed.value) * 10) / 10)   // 字符/秒
const progress = computed(() => totalCount.value > 0 ? Math.round((correctCount.value / totalCount.value) * 100) : 0)

function submit() {
  if (timer) { clearInterval(timer); timer = null }
  const elapsed = Math.round((Date.now() - startTime) / 1000)
  const result = calculateResult(
    props.question.name,
    props.question.text,
    inputText.value,
    props.timeLimit,
    elapsed
  )
  emit('finish', result)
}

onMounted(() => {
  remaining.value = props.timeLimit
  timer = setInterval(() => {
    remaining.value--
    now.value = Date.now()
    if (remaining.value <= 0) submit()
  }, 1000)
})

onUnmounted(() => {
  if (timer) clearInterval(timer)
})
</script>

<template>
  <div class="typing-page">
    <div class="top-bar">
      <h2>{{ question.name }}</h2>
      <div class="stats">
        <span class="stat">✅ {{ correctCount }}/{{ totalCount }}</span>
        <span class="stat">🎯 {{ accuracy }}%</span>
        <span class="stat">⚡ {{ cps }} 字/秒</span>
        <TimerBar :remaining="remaining" :total="timeLimit" />
      </div>
    </div>

    <div class="progress-mini">
      <div class="progress-fill" :style="{ width: progress + '%' }"></div>
    </div>

    <div class="text-section">
      <TextDisplay :chars="chars" />
    </div>

    <div class="input-section">
      <InputArea ref="inputRef" @input="(v: string) => inputText = v" />
      <button class="submit-btn" @click="submit">📝 提交答卷</button>
    </div>
  </div>
</template>

<style scoped>
.typing-page {
  display: flex;
  flex-direction: column;
  height: 100vh;
  max-height: 100vh;
  padding: 12px;
  gap: 10px;
}
.top-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  background: var(--card);
  border-radius: 12px;
  padding: 12px 20px;
  box-shadow: 0 1px 6px rgba(0,0,0,0.06);
  flex-shrink: 0;
}
.top-bar h2 { font-size: 16px; }
.stats { display: flex; gap: 16px; align-items: center; }
.stat { font-size: 14px; white-space: nowrap; }
.progress-mini {
  height: 4px;
  background: #e0e0e0;
  border-radius: 2px;
  overflow: hidden;
  flex-shrink: 0;
}
.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, var(--success), #4CAF50);
  border-radius: 2px;
  transition: width 0.2s ease;
}
.text-section {
  flex: 1;
  overflow-y: auto;
  min-height: 0;
}
.input-section {
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.submit-btn {
  align-self: flex-end;
  padding: 10px 32px;
  font-size: 15px;
  background: var(--primary);
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
}
.submit-btn:hover { background: var(--primary-light); }
</style>
