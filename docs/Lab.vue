<script setup>
import { computed, ref } from 'vue'
import { initial, parse, pack } from './template.mjs'
const text = ref(initial)
const error = computed(() => {
  try { parse(text.value); return '' }
  catch (e) { return e.message }
})
function download() {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([pack(text.value)], { type: 'application/octet-stream' }))
  a.download = parse(text.value).id + '.epp'
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}
</script>

<template>
  <textarea v-model="text" aria-label="manifest.json" spellcheck="false" rows="18" />
  <p role="status" :class="{ invalid: error }">{{ error || '符合练习模板 · 3 个文件 · 离线运行' }}</p>
  <button :disabled="!!error" @click="download">下载 .epp</button>
  <button @click="text = initial">恢复示例</button>
</template>

<style scoped>
textarea { width: 100%; font: 14px/1.6 var(--vp-font-family-mono); padding: 16px; background: var(--vp-c-bg-soft); border-radius: 12px; resize: vertical; }
button { background: var(--vp-c-brand-3); color: white; padding: 7px 18px; border-radius: 20px; margin-right: 12px; }
button + button { background: var(--vp-c-bg-soft); color: var(--vp-c-text-1); }
button:disabled { opacity: .45; }
.invalid { color: var(--vp-c-danger-1); }
</style>
