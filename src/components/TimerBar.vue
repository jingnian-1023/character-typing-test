<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  remaining: number
  total: number
}>()

const pct = computed(() => (props.remaining / props.total) * 100)
const minutes = computed(() => Math.floor(props.remaining / 60))
const seconds = computed(() => props.remaining % 60)
const isUrgent = computed(() => props.remaining <= 30)
</script>

<template>
  <div class="timer-bar" :class="{ urgent: isUrgent }">
    <div class="bar-bg">
      <div class="bar-fill" :style="{ width: pct + '%' }"></div>
    </div>
    <span class="time-text">
      ⏱ {{ String(minutes).padStart(2, '0') }}:{{ String(seconds).padStart(2, '0') }}
    </span>
  </div>
</template>

<style scoped>
.timer-bar {
  display: flex;
  align-items: center;
  gap: 12px;
}
.bar-bg {
  flex: 1;
  height: 8px;
  background: #e0e0e0;
  border-radius: 4px;
  overflow: hidden;
}
.bar-fill {
  height: 100%;
  background: var(--success);
  border-radius: 4px;
  transition: width 1s linear;
}
.urgent .bar-fill { background: var(--danger); animation: pulse 0.5s infinite; }
.time-text { font-size: 18px; font-weight: 700; font-variant-numeric: tabular-nums; min-width: 64px; text-align: right; }
@keyframes pulse { 50% { opacity: 0.6; } }
</style>
