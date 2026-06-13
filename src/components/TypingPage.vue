<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, nextTick } from 'vue'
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
const ghostRef = ref<HTMLTextAreaElement | null>(null)
let timer: ReturnType<typeof setInterval> | null = null
let isComposing = false
let lastGhostValue = ''   // 记录已处理的 textarea 值，用于增量去重

// ---- 计算属性 ----
const chars = computed(() => compareChars(props.question.text, inputText.value, props.question.segments))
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
  emit('finish', calculateResult(props.question.name, props.question.text, inputText.value, props.timeLimit, elapsedSec, props.question.segments))
}

// ---- 幽灵 textarea 输入处理 ----
// 需要一个真实 DOM 元素承载 IME 组合输入（中文输入法依赖真实 input/textarea）
// textarea 值仅用于检测增量，每次处理后清空

function handleGhostCompositionStart() {
  isComposing = true
}

function handleGhostCompositionEnd(e: CompositionEvent) {
  isComposing = false
  // IME 最终确认的文字一次性追加
  const composed = e.data || ''
  if (composed) {
    for (const ch of [...composed]) {
      if (inputText.value.length >= totalCount.value) break
      inputText.value += ch
    }
    if (ghostRef.value) ghostRef.value.value = ''
    lastGhostValue = ''
  }
  nextTick(focusGhost)
  if (isComplete.value) setTimeout(submit, 150)
}

function handleGhostInput() {
  // 中文组合中 → 全部忽略（等 compositionend 一次性处理）
  if (isComposing) return

  const ta = ghostRef.value
  if (!ta || inputText.value.length >= totalCount.value) return

  const raw = ta.value
  if (!raw) { nextTick(focusGhost); return }

  // 只取增量（本轮新输入的字符，去重）
  const delta = raw.slice(lastGhostValue.length)
  lastGhostValue = raw

  for (const ch of [...delta]) {
    if (inputText.value.length >= totalCount.value) break
    inputText.value += ch
  }

  nextTick(focusGhost)
  if (isComplete.value) setTimeout(submit, 150)
}

function handleGhostKeydown(e: KeyboardEvent) {
  if (isComposing) return       // 中文组合中放行
  if (e.ctrlKey || e.altKey || e.metaKey) return

  if (e.key === 'Backspace') {
    e.preventDefault()
    inputText.value = inputText.value.slice(0, -1)
    if (ghostRef.value) {
      ghostRef.value.value = ''
      lastGhostValue = ''
    }
  }
  nextTick(focusGhost)
}

// ---- 点击页面任意位置自动聚焦幽灵框 ----
function focusGhost() {
  ghostRef.value?.focus()
}

onMounted(() => {
  remaining.value = props.timeLimit
  timer = setInterval(() => {
    remaining.value--
    now.value = Date.now()
    if (remaining.value <= 0) submit()
  }, 1000)

  // 自动聚焦幽灵 textarea
  nextTick(() => ghostRef.value?.focus())
})

onUnmounted(() => {
  if (timer) clearInterval(timer)
})
</script>

<template>
  <!-- 点击任意位置聚焦幽灵框，唤出 IME -->
  <div class="typing-page" @click="focusGhost">
    <div class="top-bar" @click.stop>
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

    <div class="progress-mini" @click.stop>
      <div class="progress-fill" :style="{ width: progress + '%' }"></div>
    </div>

    <!-- 幽灵 textarea — IME 必须附着于真实 DOM 元素 -->
    <textarea
      ref="ghostRef"
      class="ghost-input"
      autocomplete="off"
      autocorrect="off"
      autocapitalize="off"
      spellcheck="false"
      @input="handleGhostInput"
      @keydown="handleGhostKeydown"
      @compositionstart="handleGhostCompositionStart"
      @compositionend="handleGhostCompositionEnd"
      @paste.prevent
      @copy.prevent
      @cut.prevent
      @contextmenu.prevent
    ></textarea>

    <div class="text-section" @click.stop>
      <TextDisplay :chars="chars" />
    </div>

    <div class="hint-bar" @click.stop>
      <span v-if="!isComplete">🖮 点击页面任意位置开始录入 · 退格修改 · 打完自动交卷</span>
      <span v-else class="done-hint">✅ 录入完成，正在提交...</span>
    </div>
  </div>
</template>

<style>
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

/* 幽灵输入框 — 承载 IME 但不可见 */
.ghost-input {
  position: fixed;
  top: -9999px;
  left: -9999px;
  width: 1px;
  height: 1px;
  opacity: 0;
  pointer-events: none;
  resize: none;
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
