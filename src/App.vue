<script setup lang="ts">
import { ref } from 'vue'
import type { PageView, Question } from './types'
import StartPage from './components/StartPage.vue'
import TypingPage from './components/TypingPage.vue'
import ResultPage from './components/ResultPage.vue'
import type { TestResult } from './types'

const view = ref<PageView>('start')
const selectedQ = ref<Question | null>(null)
const lastResult = ref<TestResult | null>(null)
const timeLimit = ref(300)  // 默认 5 分钟

function onStart(q: Question, seconds: number) {
  selectedQ.value = q
  timeLimit.value = seconds
  view.value = 'typing'
}

function onFinish(result: TestResult) {
  lastResult.value = result
  view.value = 'result'
}

function onBack() {
  view.value = 'start'
  selectedQ.value = null
  lastResult.value = null
}
</script>

<template>
  <StartPage v-if="view === 'start'" @start="onStart" />
  <TypingPage
    v-else-if="view === 'typing' && selectedQ"
    :question="selectedQ"
    :time-limit="timeLimit"
    @finish="onFinish"
  />
  <ResultPage
    v-else-if="view === 'result' && lastResult"
    :result="lastResult"
    @back="onBack"
  />
</template>

<style>
:root {
  --primary: #1B3A5C;
  --primary-light: #2A5A8A;
  --success: #2D7D46;
  --danger: #C0392B;
  --bg: #f0f2f5;
  --card: #ffffff;
  --text: #333333;
  --text-secondary: #888888;
  --border: #e0e0e0;
}

body {
  background: var(--bg);
  color: var(--text);
}

#app {
  max-width: 900px;
  margin: 0 auto;
  min-height: 100vh;
  padding: 16px;
}
</style>
