<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import type { Question, TestResult } from '../types'
import { compareChars, calculateResult } from '../engine/scorer'
import TimerBar from './TimerBar.vue'
import TextDisplay from './TextDisplay.vue'

const props = defineProps<{
  question: Question
  timeLimit: number
}>()

const emit = defineEmits<{
  (e: 'finish', result: TestResult): void
}>()

// ---- 状态 ----
const inputText = ref('')
const remaining = ref(props.timeLimit)
const startTime = Date.now()
const now = ref(Date.now())
let timer: ReturnType<typeof setInterval> | null = null
let isComposing = false   // 中文输入法组合中

// ---- 计算属性 ----
const chars = computed(() => compareChars(props.question.text, inputText.value))
const visibleChars = computed(() => chars.value.filter(c => c.char !== '\n'))
const correctCount = computed(() => visibleChars.value.filter(c => c.status === 'correct').length)
const wrongCount = computed(() => visibleChars.value.filter(c => c.status === 'wrong').length)
const totalCount = computed(() => visibleChars.value.length)
const accuracy = computed(() => totalCount.value > 0 ? Math.round((correctCount.value / totalCount.value) * 100) : 0)
const elapsed = computed(() => Math.max(1, Math.round((now.value - startTime) / 1000)))
const cps = computed(() => Math.round((inputText.value.length / elapsed.value) * 10) / 10)
const progress = computed(() => totalCount.value > 0 ? Math.round(((correctCount.value + wrongCount.value) / totalCount.value) * 100) : 0)
const isComplete = computed(() => correctCount.value + wrongCount.value >= totalCount.value)

// ---- 自动提交 ----
function submit() {
  if (timer) { clearInterval(timer); timer = null }
  const elapsedSec = Math.round((Date.now() - startTime) / 1000)
  emit('finish', calculateResult(props.question.name, props.question.text, inputText.value, props.timeLimit, elapsedSec))
}

// ---- 全局键盘监听 ----
function handleKeydown(e: KeyboardEvent) {
  if (isComposing) return
  if (e.ctrlKey || e.altKey || e.metaKey) return   // 快捷键放行

  if (e.key === 'Backspace') {
    e.preventDefault()
    inputText.value = inputText.value.slice(0, -1)
    return
  }

  // 可见字符：字母/数字/符号（含中文等组合输入在 compositionend 处理）
  if (e.key.length === 1) {
    e.preventDefault()
    if (visibleChars.value.length >= totalCount.value) return  // 已完成不再追加
    inputText.value += e.key
    // 每帧检查是否完成
    if (isComplete.value) {
      setTimeout(submit, 150)  // 延迟让最后一帧渲染
    }
  }
}

function handleCompositionStart() { isComposing = true }
function handleCompositionEnd(e: CompositionEvent) {
  isComposing = false
  // 中文输入法确认后的文本
  const composed = e.data || ''
  if (composed) {
    for (const ch of [...composed]) {
      if (visibleChars.value.length >= totalCount.value) break
      inputText.value += ch
    }
    if (isComplete.value) setTimeout(submit, 150)
  }
}

onMounted(() => {
  remaining.value = props.timeLimit
  timer = setInterval(() => {
    remaining.value--
    now.value = Date.now()
    if (remaining.value <= 0) submit()
  }, 1000)
  window.addEventListener('keydown', handleKeydown)
  window.addEventListener('compositionstart', handleCompositionStart)
  window.addEventListener('compositionend', handleCompositionEnd)
})

onUnmounted(() => {
  if (timer) clearInterval(timer)
  window.removeEventListener('keydown', handleKeydown)
  window.removeEventListener('compositionstart', handleCompositionStart)
  window.removeEventListener('compositionend', handleCompositionEnd)
})
</script>

<template>
  <div class="typing-page">
    <div class="top-bar">
      <div class="top-left">
        <span class="q-icon">⌨️</span>
        <span class="q-name">{{ question.name }}</span>
      </div>
      <div class="top-right">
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

    <div class="hint-bar">
      <span v-if="!isComplete">🖮 直接键盘录入 · 退格修改 · 打完自动交卷</span>
      <span v-else class="done-hint">✅ 录入完成，正在提交...</span>
    </div>
  </div>
</template>

<style>
/* 沉浸式暗色主题 — 全局注入（scoped 不适用动态 body 背景） */
body {
  background: #1a1a2e !important;
  color: #e0e0e0;
}
</style>

<style scoped>
.typing-page {
  display: flex;
  flex-direction: column;
  height: 100vh;
  max-height: 100vh;
  padding: 14px 20px;
  gap: 10px;
  background: #1a1a2e;
}
.top-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  padding: 10px 0;
  flex-shrink: 0;
  border-bottom: 1px solid #2a2a4a;
}
.top-left { display: flex; align-items: center; gap: 8px; }
.q-icon { font-size: 18px; }
.q-name { font-size: 16px; font-weight: 600; color: #ccc; }
.top-right { display: flex; gap: 14px; align-items: center; }
.stat { font-size: 13px; color: #aaa; white-space: nowrap; }
.progress-mini {
  height: 3px;
  background: #2a2a4a;
  border-radius: 2px;
  overflow: hidden;
  flex-shrink: 0;
}
.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #4ecca3, #36b37e);
  border-radius: 2px;
  transition: width 0.15s ease;
}
.text-section {
  flex: 1;
  overflow-y: auto;
  min-height: 0;
}
.hint-bar {
  text-align: center;
  font-size: 12px;
  color: #666;
  padding: 8px 0 4px;
  flex-shrink: 0;
}
.done-hint { color: #4ecca3; }
</style>
