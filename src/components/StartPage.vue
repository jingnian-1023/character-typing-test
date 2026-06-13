<script setup lang="ts">
import { ref } from 'vue'
import type { Question } from '../types'
import questionsData from '../mock/questions.json'

const emit = defineEmits<{
  (e: 'start', question: Question, timeLimit: number): void
}>()

const tellerId = ref('')
const timeOptions = [60, 120, 180, 300, 600]
const selectedTime = ref(300)
const questions: Question[] = questionsData as Question[]

function start(q: Question) {
  if (!tellerId.value.trim()) return alert('请输入柜员号')
  emit('start', q, selectedTime.value)
}
</script>

<template>
  <div class="start-page">
    <div class="hero">
      <h1>⌨️ 字符录入测试系统</h1>
      <p>银行技能竞赛 · 考生答题端</p>
    </div>

    <div class="card login-card">
      <label>柜员号</label>
      <input
        v-model="tellerId"
        type="text"
        placeholder="请输入柜员号"
        class="teller-input"
        @keydown.enter="questions.length > 0 && start(questions[0])"
      />
    </div>

    <div class="card">
      <div class="card-header">
        <h2>📋 可用题库</h2>
        <div class="time-select">
          <span>测试时长：</span>
          <select v-model="selectedTime">
            <option v-for="t in timeOptions" :key="t" :value="t">
              {{ t >= 60 ? t / 60 + ' 分钟' : t + ' 秒' }}
            </option>
          </select>
        </div>
      </div>
      <div class="question-list">
        <div
          v-for="q in questions"
          :key="q.id"
          class="question-card"
          @click="start(q)"
        >
          <div class="q-name">{{ q.name }}</div>
          <div class="q-meta">
            <span class="q-category">{{ q.category === 'chinese' ? '中文' : q.category === 'digit' ? '数字' : '混合' }}</span>
            <span class="q-chars">{{ q.charCount }} 字符</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.start-page { display: flex; flex-direction: column; gap: 16px; padding-top: 32px; }
.hero { text-align: center; margin-bottom: 8px; }
.hero h1 { font-size: 26px; color: var(--primary); }
.hero p { color: var(--text-secondary); margin-top: 4px; }
.card { background: var(--card); border-radius: 12px; padding: 20px; box-shadow: 0 1px 6px rgba(0,0,0,0.06); }
.card-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; }
.card-header h2 { font-size: 16px; }
.time-select { font-size: 13px; color: var(--text-secondary); }
.time-select select { margin-left: 4px; padding: 4px 8px; border-radius: 4px; border: 1px solid var(--border); }
.login-card { display: flex; flex-direction: column; gap: 8px; }
.login-card label { font-size: 14px; font-weight: 600; color: var(--primary); }
.teller-input { padding: 10px 14px; font-size: 16px; border: 1px solid var(--border); border-radius: 8px; outline: none; }
.teller-input:focus { border-color: var(--primary); }
.question-list { display: flex; flex-direction: column; gap: 8px; }
.question-card { padding: 14px 16px; border: 1px solid var(--border); border-radius: 8px; cursor: pointer; transition: all 0.15s; }
.question-card:hover { border-color: var(--primary); background: #f8fafd; }
.q-name { font-size: 15px; font-weight: 600; }
.q-meta { display: flex; gap: 12px; margin-top: 6px; font-size: 12px; color: var(--text-secondary); }
.q-category { background: #eef2f7; padding: 2px 8px; border-radius: 4px; }
</style>
