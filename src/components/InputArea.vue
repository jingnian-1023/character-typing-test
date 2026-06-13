<script setup lang="ts">
import { ref, onMounted } from 'vue'

const input = ref<HTMLInputElement | null>(null)
const emit = defineEmits<{
  (e: 'input', value: string): void
}>()

onMounted(() => {
  input.value?.focus()
})

function onInput() {
  emit('input', input.value?.value || '')
}

function focus() { input.value?.focus() }

defineExpose({ focus })
</script>

<template>
  <div class="input-area">
    <input
      ref="input"
      type="text"
      class="typing-input"
      autocomplete="off"
      autocorrect="off"
      autocapitalize="off"
      spellcheck="false"
      @input="onInput"
      @paste.prevent
      @copy.prevent
      @cut.prevent
      @contextmenu.prevent
      placeholder="在此录入..."
    />
    <p class="hint">🖮 禁止复制粘贴，仅键盘输入 · 退格键可修改 · 对照上方原文逐字录入</p>
  </div>
</template>

<style scoped>
.input-area { display: flex; flex-direction: column; gap: 4px; }
.typing-input {
  width: 100%;
  padding: 16px 18px;
  font-size: 20px;
  font-family: "Courier New", "SimSun", "Microsoft YaHei", monospace;
  letter-spacing: 2px;
  border: 2px solid var(--primary);
  border-radius: 8px;
  outline: none;
  background: white;
}
.typing-input:focus { border-color: var(--primary-light); box-shadow: 0 0 0 3px rgba(27,58,92,0.1); }
.hint { font-size: 12px; color: var(--text-secondary); text-align: center; }
</style>
