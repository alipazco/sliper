<script setup lang="ts">
// کارت مناسبتی (بلک فرایدی / کریسمس / ولنتاین): همه‌ی محصولات تخفیف‌دار توی یک کادر هم‌رنگ تم، با شمارش معکوس.
const props = defineProps<{ occasion: any; now: number }>()
const { public: { apiBase } } = useRuntimeConfig()

const { data } = await useFetch<any>(`${apiBase}/products/on-sale`, { query: { limit: 120 } })
const products = computed<any[]>(() => data.value?.data?.products ?? [])
const total = computed(() => data.value?.data?.total ?? products.value.length)

const SHOWN = 10
const expanded = ref(false)
const visible = computed(() => (expanded.value ? products.value : products.value.slice(0, SHOWN)))
const maxOff = computed(() => Math.max(0, ...products.value.map(p => p.discount_percent || 0)))

// متن و نمادهای هر تم
const META: Record<string, { kicker: string; marquee: string[]; glyph: string }> = {
  'black-friday': { kicker: 'BLACK FRIDAY', marquee: ['BLACK FRIDAY', 'بلک فرایدی', 'تخفیف ویژه'], glyph: '✦' },
  'christmas': { kicker: 'MERRY CHRISTMAS', marquee: ['MERRY CHRISTMAS', 'کریسمس مبارک', 'هدیه‌ی ویژه'], glyph: '❄' },
  'valentine': { kicker: 'HAPPY VALENTINE', marquee: ['HAPPY VALENTINE', 'ولنتاین مبارک', 'هدیه‌ی عاشقانه'], glyph: '♥' },
}
const meta = computed(() => META[props.occasion?.theme] ?? META['black-friday'])

const left = computed(() => Math.max(0, props.occasion.endMs - props.now))
const parts = computed(() => {
  const s = Math.floor(left.value / 1000)
  const pad = (n: number) => String(n).padStart(2, '0')
  return [
    {l: 'روز', v: pad(Math.floor(s / 86400))},
    {l: 'ساعت', v: pad(Math.floor((s % 86400) / 3600))},
    {l: 'دقیقه', v: pad(Math.floor((s % 3600) / 60))},
    {l: 'ثانیه', v: pad(s % 60)},
  ]
})
</script>

<template>
  <section v-if="products.length" class="bf-card" :class="`oc-${occasion.theme}`">
    <div class="bf-glow" aria-hidden="true"></div>
    <div v-if="occasion.theme === 'christmas'" class="oc-lights" aria-hidden="true"></div>
    <span v-if="occasion.theme === 'valentine'" class="oc-heart oc-heart-a" aria-hidden="true">♥</span>
    <span v-if="occasion.theme === 'valentine'" class="oc-heart oc-heart-b" aria-hidden="true">♥</span>

    <div class="bf-top">
      <div>
        <span class="bf-kicker">{{ meta.kicker }}</span>
        <h2 class="bf-title">{{ occasion.title }}</h2>
        <p v-if="occasion.subtitle" class="bf-sub">{{ occasion.subtitle }}</p>
        <p v-else-if="maxOff" class="bf-sub">تا {{ maxOff }}٪ تخفیف روی {{ total }} محصول</p>
      </div>

      <ClientOnly>
        <div class="bf-timer" dir="ltr" aria-label="زمان باقی‌مانده">
          <div v-for="p in parts" :key="p.l" class="bf-t">
            <b>{{ p.v }}</b><small>{{ p.l }}</small>
          </div>
        </div>
      </ClientOnly>
    </div>

    <div class="bf-marquee" aria-hidden="true">
      <div class="bf-marquee-track">
        <span v-for="i in 12" :key="i"><template v-for="t in meta.marquee" :key="t">{{ t }} <i>{{ meta.glyph }}</i> </template></span>
      </div>
    </div>

    <div class="bf-grid">
      <ProductTile v-for="p in visible" :key="p.id" :product="p"/>
    </div>

    <div class="bf-actions">
      <button v-if="products.length > SHOWN" type="button" class="bf-btn" @click="expanded = !expanded">
        {{ expanded ? 'نمایش کمتر' : `نمایش همه‌ی ${total} محصول تخفیف‌دار` }}
      </button>
      <NuxtLink to="/products?sort_by=sale" class="bf-link">مشاهده در فروشگاه</NuxtLink>
    </div>
  </section>
</template>

<style scoped>
/* رنگ هر تم با متغیر؛ بقیه‌ی استایل بین تم‌ها مشترک است */
.bf-card {
  --oc-bg: linear-gradient(160deg, #0b0b0c 0%, #151518 55%, #0b0b0c 100%);
  --oc-accent: #ffbe33;
  --oc-ink: #000;
  --oc-glow: #ffbe33;
  --oc-mq-bg: #ffbe33;
  --oc-mq-ink: #000;
  --oc-border: rgba(255, 255, 255, .1);
  --oc-shadow: rgba(0, 0, 0, .5);
  @apply relative my-4 overflow-hidden rounded-[2rem] p-4 text-white shadow-2xl sm:p-6;
  background-image: var(--oc-bg);
  border: 1px solid var(--oc-border);
  box-shadow: 0 25px 50px -12px var(--oc-shadow);
}

/* کریسمس: سبز کاج + قرمز، با طلایی هم‌رنگ برند */
.oc-christmas {
  --oc-bg: linear-gradient(160deg, #06261a 0%, #0f4230 55%, #06261a 100%);
  --oc-accent: #ffbe33;
  --oc-ink: #2a1a00;
  --oc-glow: #ff4d5a;
  --oc-mq-bg: #c62832;
  --oc-mq-ink: #fff;
  --oc-border: rgba(255, 190, 51, .45);
  --oc-shadow: rgba(6, 38, 26, .65);
}

/* ولنتاین: شرابی + رُز برند (#E58B9A) */
.oc-valentine {
  --oc-bg: linear-gradient(160deg, #4a1325 0%, #7a2342 55%, #4a1325 100%);
  --oc-accent: #E58B9A;
  --oc-ink: #3b0f1d;
  --oc-glow: #E58B9A;
  --oc-mq-bg: #E58B9A;
  --oc-mq-ink: #3b0f1d;
  --oc-border: rgba(229, 139, 154, .5);
  --oc-shadow: rgba(74, 19, 37, .6);
}

/* چراغ‌های کریسمس بالای کادر */
.oc-lights {
  @apply pointer-events-none absolute inset-x-0 top-0 h-3;
  background:
    radial-gradient(circle at 10px 6px, #ff4d5a 0 3px, transparent 4px),
    radial-gradient(circle at 30px 6px, #ffbe33 0 3px, transparent 4px),
    radial-gradient(circle at 50px 6px, #5dd39e 0 3px, transparent 4px),
    radial-gradient(circle at 70px 6px, #6ec1ff 0 3px, transparent 4px);
  background-size: 80px 12px;
  filter: drop-shadow(0 0 4px rgba(255, 255, 255, .55));
  animation: oc-blink 2.4s ease-in-out infinite;
}

@keyframes oc-blink {
  50% {
    opacity: .45;
  }
}

.oc-heart {
  @apply pointer-events-none absolute select-none text-[#E58B9A];
  opacity: .16;
}

.oc-heart-a {
  @apply -left-4 -top-6 text-[9rem];
  transform: rotate(-14deg);
}

.oc-heart-b {
  @apply -bottom-10 right-8 text-[7rem];
  transform: rotate(12deg);
}

.bf-glow {
  @apply pointer-events-none absolute -top-24 right-1/2 h-64 w-[34rem] translate-x-1/2 rounded-full opacity-40 blur-3xl;
  background: radial-gradient(closest-side, var(--oc-glow), transparent);
}

.bf-top {
  @apply relative flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between;
}

.bf-kicker {
  @apply inline-block rounded-full px-3 py-0.5 text-[11px] font-black;
  background: var(--oc-accent);
  color: var(--oc-ink);
  letter-spacing: .25em;
  direction: ltr;
}

.bf-title {
  @apply mt-2 text-4xl text-white sm:text-5xl;
  text-shadow: 0 0 28px color-mix(in srgb, var(--oc-glow) 45%, transparent);
}

.bf-sub {
  @apply mt-1 text-sm text-white/70;
}

.bf-timer {
  @apply flex gap-2;
}

.bf-t {
  @apply flex min-w-[3.6rem] flex-col items-center rounded-2xl border border-white/15 bg-white/5 px-2 py-2;
}

.bf-t b {
  @apply text-2xl leading-none;
  color: var(--oc-accent);
  font-family: ui-monospace, Menlo, Consolas, monospace;
  font-variant-numeric: tabular-nums;
}

.bf-t small {
  @apply mt-1 text-[10px] text-white/60;
}

.bf-marquee {
  @apply relative -mx-4 my-4 overflow-hidden border-y border-white/10 py-1.5 sm:-mx-6;
  background: var(--oc-mq-bg);
  color: var(--oc-mq-ink);
  direction: ltr;
}

.bf-marquee-track {
  @apply flex w-max gap-6 whitespace-nowrap text-xs font-black;
  letter-spacing: .12em;
  animation: bf-scroll 28s linear infinite;
}

.bf-marquee-track i {
  @apply mx-2 not-italic;
}

.bf-grid {
  @apply relative grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-5;
}

.bf-actions {
  @apply relative mt-5 flex flex-col items-center gap-3 sm:flex-row sm:justify-center;
}

.bf-btn {
  @apply rounded-full px-6 py-2.5 text-sm font-black transition hover:brightness-110;
  background: var(--oc-accent);
  color: var(--oc-ink);
}

.bf-link {
  @apply text-sm text-white/70 underline-offset-4 hover:text-white hover:underline;
}

@keyframes bf-scroll {
  to {
    transform: translateX(-50%);
  }
}

@media (prefers-reduced-motion: reduce) {
  .bf-marquee-track {
    animation: none;
  }
}
</style>
