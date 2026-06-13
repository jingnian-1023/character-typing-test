<script setup lang="ts">
import { computed } from 'vue'
import type { TestResult } from '../types'

const props = defineProps<{
  result: TestResult
}>()

const emit = defineEmits<{
  (e: 'back'): void
}>()

const gradeEmoji = computed(() => {
  if (props.result.accuracy >= 95) return '🏆'
  if (props.result.accuracy >= 80) return '👍'
  if (props.result.accuracy >= 60) return '📝'
  return '💪'
})
</script>

<template>
  <div class="result-page">
    <div class="hero">
      <span class="emoji">{{ gradeEmoji }}</span>
      <h1>测试完成</h1>
      <p>{{ result.questionName }}</p>
    </div>

    <div class="score-grid">
      <div class="score-item">
        <div class="value">{{ result.correctChars }}<small> / {{ result.totalChars }}</small></div>
        <div class="label">正确字符数</div>
      </div>
      <div class="score-item">
        <div class="value">{{ result.accuracy }}%</div>
        <div class="label">准确率</div>
      </div>
      <div class="score-item">
        <div class="value">{{ result.typingSpeed }}</div>
        <div class="label">录入速度 (字符/秒)</div>
      </div>
      <div class="score-item">
        <div class="value">{{ result.speedScore }}</div>
        <div class="label">速度得分</div>
      </div>
    </div>

    <div class="meta-row">
      <span>用时 {{ result.elapsed }} 秒</span>
      <span>错误 {{ result.wrongChars }} 字符</span>
    </div>

    <div class="review-card">
      <h2>🔍 错题回顾</h2>
      <p v-if="result.wrongChars === 0" class="perfect">🎉 全部正确，完美录入！</p>
      <div v-else class="review-text">
        <span
          v-for="(c, i) in result.chars"
          :key="i"
          :class="c.status"
        >{{ c.char || c.input }}</span>
      </div>
    </div>

    <button class="back-btn" @click="emit('back')">🔄 返回首页</button>
  </div>
</template>

<style scoped>
.result-page { display: flex; flex-direction: column; gap: 20px; padding-top: 24px; }
.hero { text-align: center; }
.emoji { font-size: 48px; }
.hero h1 { font-size: 24px; color: var(--primary); margin-top: 8px; }
.hero p { color: var(--text-secondary); }
.score-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.score-item { background: var(--card); border-radius: 12px; padding: 20px; text-align: center; box-shadow: 0 1px 6px rgba(0,0,0,0.06); }
.score-item .value { font-size: 28px; font-weight: 700; color: var(--primary); }
.score-item .value small { font-size: 16px; color: var(--text-secondary); }
.score-item .label { font-size: 12px; color: var(--text-secondary); margin-top: 4px; }
.meta-row { display: flex; justify-content: center; gap: 24px; font-size: 13px; color: var(--text-secondary); }
.review-card { background: var(--card); border-radius: 12px; padding: 20px; box-shadow: 0 1px 6px rgba(0,0,0,0.06); }
.review-card h2 { font-size: 16px; margin-bottom: 12px; }
.perfect { text-align: center; padding: 24px; font-size: 18px; }
.review-text { font-size: 20px; line-height: 2.2; letter-spacing: 3px; font-family: "SimSun", "Microsoft YaHei", monospace; white-space: pre-wrap; word-break: break-all; }
.review-text .correct { color: #000; }
.review-text .wrong { color: var(--danger); background: #ffebee; border-radius: 2px; }
.review-text .pending { color: #bbb; }
.back-btn { padding: 12px 32px; font-size: 15px; background: var(--primary); color: white; border: none; border-radius: 8px; cursor: pointer; align-self: center; }
.back-btn:hover { background: var(--primary-light); }
</style>
