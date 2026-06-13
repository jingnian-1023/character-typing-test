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
let timer: ReturnType<typeof setInterval> | null = null

const chars = computed(() => compareChars(props.question.text, inputText.value))
const correctCount = computed(() => chars.value.filter(c => c.status === 'correct').length)
const totalCount = computed(() => props.question.charCount)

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
        <span class="stat">
          ✅ <strong>{{ correctCount }}</strong> / {{ totalCount }}
        </span>
        <TimerBar :remaining="remaining" :total="timeLimit" />
      </div>
    </div>

    <TextDisplay :chars="chars" />

    <InputArea @input="(v: string) => inputText = v" />

    <button class="submit-btn" @click="submit">
      📝 提交答卷
    </button>
  </div>
</template>

<style scoped>
.typing-page { display: flex; flex-direction: column; gap: 14px; }
.top-bar { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px; background: var(--card); border-radius: 12px; padding: 16px 20px; box-shadow: 0 1px 6px rgba(0,0,0,0.06); }
.top-bar h2 { font-size: 16px; }
.stats { display: flex; gap: 16px; align-items: center; }
.stat { font-size: 14px; white-space: nowrap; }
.submit-btn {
  align-self: flex-end;
  padding: 10px 32px;
  font-size: 15px;
  background: var(--primary);
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  transition: background 0.2s;
}
.submit-btn:hover { background: var(--primary-light); }
</style>
