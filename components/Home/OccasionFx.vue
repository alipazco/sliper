<script setup lang="ts">
// افکت تزئینی مناسبت: برف برای کریسمس، قلب‌های شناور برای ولنتاین (فقط سمت کلاینت؛ بدون ایجاد اختلاف SSR)
const props = defineProps<{ theme: string }>()

const items = computed(() => {
  const snow = props.theme === 'christmas'
  const glyphs = snow ? ['❄', '❅', '❆', '•'] : ['♥', '♡', '♥']
  // مقادیر ثابت (نه تصادفی) تا هر بار یک‌جور رندر شود
  return Array.from({ length: snow ? 34 : 18 }, (_, i) => ({
    ch: glyphs[i % glyphs.length],
    style: {
      left: `${(i * 37) % 100}%`,
      fontSize: `${snow ? 10 + ((i * 7) % 14) : 14 + ((i * 5) % 20)}px`,
      opacity: snow ? 0.45 + ((i * 3) % 5) / 10 : 0.8,
      animationDuration: `${(snow ? 9 : 11) + ((i * 13) % 9)}s`,
      animationDelay: `-${(i * 17) % 20}s`,
      '--dx': `${((i % 2 ? 1 : -1) * (20 + ((i * 11) % 60)))}px`,
    } as Record<string, string | number>,
  }))
})
</script>

<template>
  <ClientOnly>
    <div v-if="theme === 'christmas' || theme === 'valentine'" class="oc-fx" :class="theme === 'christmas' ? 'oc-fx-snow' : 'oc-fx-hearts'" aria-hidden="true">
      <span v-for="(it, i) in items" :key="i" :style="it.style">{{ it.ch }}</span>
    </div>
  </ClientOnly>
</template>
