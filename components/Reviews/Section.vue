<script setup lang="ts">
import { numberFormat } from '~/utils/helper'

// بخش نظرات محصول: خلاصه‌ی امتیاز، لیست نظرات با عکس، فرم ثبت نظر (با آپلود عکس)
const props = defineProps<{ slug: string; productName?: string }>()
const emit = defineEmits<{ (e: 'summary', s: any): void }>()

const toast = useToast()
const { authUser } = useAuth()

const page = ref(1)
const onlyPhotos = ref(false)
const { data, refresh, pending } = await useFetch<any>('/api/reviews', {
  query: { slug: props.slug, page, with_photos: onlyPhotos },
  key: `reviews-${props.slug}`,
  watch: [page, onlyPhotos],
})
const summary = computed(() => data.value?.summary ?? { average: 0, count: 0, distribution: {} })
const reviews = computed<any[]>(() => data.value?.reviews ?? [])
const mine = computed(() => data.value?.mine)
const lastPage = computed(() => data.value?.meta?.last_page ?? 1)
watch(summary, (s) => emit('summary', s), { immediate: true })

const pct = (n: number) => (summary.value.count ? Math.round(((summary.value.distribution?.[n] ?? 0) / summary.value.count) * 100) : 0)
const dateFa = (iso: string) => {
  try { return new Date(iso).toLocaleDateString('fa-IR', { year: 'numeric', month: 'long', day: 'numeric' }) } catch { return '' }
}

// ---------- فرم ----------
const open = ref(false)
const rating = ref(0)
const hover = ref(0)
const body = ref('')
const files = ref<File[]>([])
const previews = ref<string[]>([])
const sending = ref(false)
const MAX_FILES = 4
const MAX_MB = 6

function onPick(e: Event) {
  const input = e.target as HTMLInputElement
  for (const f of Array.from(input.files ?? [])) {
    if (!f.type.startsWith('image/')) { toast.add({ title: 'فقط فایل عکس مجاز است', color: 'red' }); continue }
    if (f.size > MAX_MB * 1024 * 1024) { toast.add({ title: `حجم هر عکس حداکثر ${MAX_MB} مگابایت است`, color: 'red' }); continue }
    if (files.value.length >= MAX_FILES) { toast.add({ title: `حداکثر ${MAX_FILES} عکس`, color: 'red' }); break }
    files.value.push(f)
    previews.value.push(URL.createObjectURL(f))
  }
  input.value = ''
}
function dropFile(i: number) {
  URL.revokeObjectURL(previews.value[i])
  files.value.splice(i, 1); previews.value.splice(i, 1)
}
onBeforeUnmount(() => previews.value.forEach((u) => URL.revokeObjectURL(u)))

function startWriting() {
  if (!authUser.value) {
    toast.add({ title: 'برای ثبت نظر اول وارد حسابت شو', color: 'red' })
    return navigateTo('/auth/login')
  }
  open.value = true
}

async function submit() {
  if (!rating.value) return void toast.add({ title: 'به محصول امتیاز بده', color: 'red' })
  if (body.value.trim().length < 5) return void toast.add({ title: 'نظرت رو کمی کامل‌تر بنویس', color: 'red' })
  const fd = new FormData()
  fd.append('rating', String(rating.value))
  fd.append('body', body.value.trim())
  files.value.forEach((f) => fd.append('images', f))
  sending.value = true
  try {
    await $fetch('/api/reviews', { method: 'POST', query: { slug: props.slug }, body: fd })
    toast.add({ title: 'نظرت ثبت شد و بعد از تأیید نمایش داده می‌شود 💛', color: 'green' })
    open.value = false; rating.value = 0; body.value = ''
    previews.value.forEach((u) => URL.revokeObjectURL(u)); files.value = []; previews.value = []
    await refresh()
  } catch (e: any) {
    const msgs = Object.values(e?.data?.data?.message ?? {}).flat() as string[]
    toast.add({ title: msgs[0] || 'ثبت نظر انجام نشد؛ دوباره تلاش کن', color: 'red' })
  } finally { sending.value = false }
}

async function removeMine() {
  if (!confirm('نظرت حذف شود؟')) return
  try { await $fetch('/api/reviews/mine', { method: 'DELETE', query: { slug: props.slug } }); await refresh() } catch {}
}

// ---------- نمایش بزرگ عکس ----------
const lightbox = ref<{ list: string[]; i: number } | null>(null)
const lbKey = (e: KeyboardEvent) => {
  if (!lightbox.value) return
  if (e.key === 'Escape') lightbox.value = null
  if (e.key === 'ArrowRight') lightbox.value.i = (lightbox.value.i + 1) % lightbox.value.list.length
  if (e.key === 'ArrowLeft') lightbox.value.i = (lightbox.value.i - 1 + lightbox.value.list.length) % lightbox.value.list.length
}
onMounted(() => window.addEventListener('keydown', lbKey))
onBeforeUnmount(() => window.removeEventListener('keydown', lbKey))
</script>

<template>
  <section id="reviews" class="my-14">
    <div class="mb-6 flex items-center gap-3">
      <h3 class="text-xl font-extrabold text-secColor">نظرات خریداران</h3>
      <div class="h-px flex-1 bg-gray-100"/>
    </div>

    <div class="grid gap-6 md:grid-cols-12">
      <!-- خلاصه -->
      <div class="md:col-span-4">
        <div class="rv-card">
          <div class="flex items-end gap-3">
            <span class="text-5xl font-black text-secColor">{{ summary.count ? summary.average : '—' }}</span>
            <div class="pb-1">
              <div class="rv-stars" :aria-label="`امتیاز ${summary.average} از ۵`">
                <span v-for="n in 5" :key="n" :class="n <= Math.round(summary.average) ? 'on' : ''">★</span>
              </div>
              <p class="text-xs text-gray-400">از {{ numberFormat(summary.count) }} نظر</p>
            </div>
          </div>
          <div class="mt-4 space-y-1.5">
            <div v-for="n in [5, 4, 3, 2, 1]" :key="n" class="flex items-center gap-2 text-xs text-gray-500">
              <span class="w-3">{{ n }}</span>
              <div class="h-2 flex-1 overflow-hidden rounded-full bg-gray-100">
                <div class="h-full rounded-full bg-mainColor transition-all" :style="{ width: pct(n) + '%' }"/>
              </div>
              <span class="w-8 text-left">{{ pct(n) }}٪</span>
            </div>
          </div>
          <button class="rv-btn mt-5 w-full" @click="startWriting">✍️ نظر خودت رو بنویس</button>
          <p class="mt-2 text-center text-[11px] text-gray-400">می‌تونی عکس محصول رو هم بفرستی</p>
        </div>
      </div>

      <!-- لیست -->
      <div class="md:col-span-8">
        <!-- فرم -->
        <form v-if="open" class="rv-card mb-4" @submit.prevent="submit">
          <p class="mb-2 text-sm font-bold text-secColor">امتیاز شما به «{{ productName }}»</p>
          <div class="rv-pick" @mouseleave="hover = 0">
            <button v-for="n in 5" :key="n" type="button" :class="n <= (hover || rating) ? 'on' : ''"
                    :aria-label="`${n} ستاره`" @mouseenter="hover = n" @click="rating = n">★</button>
          </div>
          <textarea v-model="body" rows="4" maxlength="2000" class="rv-input mt-3"
                    placeholder="از کیفیت، راحتی و سایز بگو تا بقیه راحت‌تر انتخاب کنن…"/>
          <div class="mt-3 flex flex-wrap items-center gap-2">
            <div v-for="(src, i) in previews" :key="src" class="relative h-16 w-16 overflow-hidden rounded-xl border border-gray-200">
              <img :src="src" alt="" class="h-full w-full object-cover">
              <button type="button" class="absolute left-0.5 top-0.5 grid h-5 w-5 place-items-center rounded-full bg-black/60 text-xs text-white" @click="dropFile(i)">×</button>
            </div>
            <label v-if="files.length < MAX_FILES" class="grid h-16 w-16 cursor-pointer place-items-center rounded-xl border-2 border-dashed border-mainColor/50 text-center text-[11px] text-secColor/70 transition hover:bg-mainColor/10">
              📷<br>افزودن عکس
              <input type="file" accept="image/*" multiple class="hidden" @change="onPick">
            </label>
          </div>
          <p class="mt-1 text-[11px] text-gray-400">حداکثر {{ MAX_FILES }} عکس، هر کدام تا {{ MAX_MB }} مگابایت. نظر بعد از تأیید تیم اسلیپر پاز نمایش داده می‌شود.</p>
          <div class="mt-4 flex gap-2">
            <button class="rv-btn" :disabled="sending">{{ sending ? 'در حال ارسال…' : 'ثبت نظر' }}</button>
            <button type="button" class="rv-btn-ghost" @click="open = false">انصراف</button>
          </div>
        </form>

        <!-- نظر خود کاربر -->
        <div v-if="mine && mine.status !== 1" class="rv-mine">
          <div class="flex items-center justify-between gap-2">
            <b class="text-sm">نظر شما</b>
            <span class="rounded-full px-2 py-0.5 text-[11px] font-bold" :class="mine.status === 0 ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-600'">
              {{ mine.status === 0 ? 'در انتظار تأیید' : 'تأیید نشد' }}
            </span>
          </div>
          <p class="mt-1 text-sm text-gray-600">{{ mine.body }}</p>
          <button class="mt-1 text-xs text-cosColor hover:underline" @click="removeMine">حذف نظر</button>
        </div>

        <div v-if="summary.count" class="mb-3 flex items-center gap-2 text-xs">
          <button class="rv-chip" :class="{ on: !onlyPhotos }" @click="onlyPhotos = false; page = 1">همه نظرات</button>
          <button class="rv-chip" :class="{ on: onlyPhotos }" @click="onlyPhotos = true; page = 1">📷 فقط با عکس</button>
        </div>

        <div v-if="pending" class="space-y-3"><USkeleton v-for="n in 2" :key="n" class="h-28 w-full rounded-2xl"/></div>
        <div v-else-if="!reviews.length" class="rv-card py-10 text-center text-sm text-gray-400">
          {{ onlyPhotos ? 'هنوز نظری با عکس ثبت نشده.' : 'هنوز نظری ثبت نشده؛ اولین نفر باش 💛' }}
        </div>

        <article v-for="r in reviews" :key="r.id" class="rv-card mb-3">
          <header class="flex items-center justify-between gap-2">
            <div class="flex items-center gap-2">
              <span class="grid h-9 w-9 place-items-center rounded-full bg-mainColor/25 text-sm font-black text-secColor">{{ r.author?.[0] }}</span>
              <div>
                <p class="text-sm font-bold text-secColor">{{ r.author }}</p>
                <p class="text-[11px] text-gray-400">{{ dateFa(r.created_at) }}</p>
              </div>
            </div>
            <span v-if="r.verified_purchase" class="rounded-full bg-green-100 px-2 py-0.5 text-[11px] font-bold text-green-700">✓ خریدار</span>
          </header>
          <div class="rv-stars mt-2"><span v-for="n in 5" :key="n" :class="n <= r.rating ? 'on' : ''">★</span></div>
          <p class="mt-2 whitespace-pre-line text-sm leading-7 text-gray-600">{{ r.body }}</p>
          <div v-if="r.images?.length" class="mt-3 flex flex-wrap gap-2">
            <button v-for="(src, i) in r.images" :key="src" type="button" class="h-20 w-20 overflow-hidden rounded-xl border border-gray-100 transition hover:scale-105" @click="lightbox = { list: r.images, i }">
              <img :src="src" :alt="`عکس مشتری ${i + 1}`" loading="lazy" class="h-full w-full object-cover">
            </button>
          </div>
          <div v-if="r.admin_reply" class="mt-3 rounded-2xl bg-mainColor/15 p-3 text-sm text-secColor">
            <b class="text-xs">پاسخ اسلیپر پاز:</b>
            <p class="mt-0.5 leading-7">{{ r.admin_reply }}</p>
          </div>
        </article>

        <div v-if="lastPage > 1" class="mt-4 flex justify-center gap-1">
          <button v-for="n in lastPage" :key="n" class="rv-chip" :class="{ on: n === page }" @click="page = n">{{ n }}</button>
        </div>
      </div>
    </div>

    <!-- نمایش بزرگ -->
    <Teleport to="body">
      <div v-if="lightbox" class="fixed inset-0 z-[100] grid place-items-center bg-black/85 p-4" @click.self="lightbox = null">
        <img :src="lightbox.list[lightbox.i]" alt="" class="max-h-[85vh] max-w-full rounded-2xl object-contain">
        <button class="absolute right-4 top-4 h-10 w-10 rounded-full bg-white/15 text-2xl text-white" aria-label="بستن" @click="lightbox = null">×</button>
        <template v-if="lightbox.list.length > 1">
          <button class="absolute left-3 top-1/2 h-10 w-10 -translate-y-1/2 rounded-full bg-white/15 text-2xl text-white" aria-label="قبلی" @click="lightbox.i = (lightbox.i - 1 + lightbox.list.length) % lightbox.list.length">‹</button>
          <button class="absolute right-3 top-1/2 h-10 w-10 -translate-y-1/2 rounded-full bg-white/15 text-2xl text-white" aria-label="بعدی" @click="lightbox.i = (lightbox.i + 1) % lightbox.list.length">›</button>
        </template>
      </div>
    </Teleport>
  </section>
</template>

<style scoped>
.rv-card {
  @apply rounded-3xl border border-gray-100 bg-white p-4 shadow-sm;
}

.rv-mine {
  @apply mb-3 rounded-2xl border border-dashed border-mainColor/60 bg-mainColor/10 p-3;
}

.rv-stars {
  @apply flex gap-0.5 text-lg leading-none text-gray-200;
}

.rv-stars .on {
  @apply text-mainColor;
}

.rv-pick {
  @apply flex gap-1 text-3xl leading-none text-gray-200;
  direction: ltr;
  justify-content: flex-end;
}

.rv-pick button {
  @apply transition hover:scale-110;
}

.rv-pick .on {
  @apply text-mainColor;
}

.rv-input {
  @apply w-full resize-y rounded-2xl border border-gray-200 bg-white p-3 text-sm outline-none transition focus:border-mainColor focus:ring-2 focus:ring-mainColor/30;
}

.rv-btn {
  @apply rounded-full bg-mainColor px-6 py-2 text-sm font-black text-secColor shadow transition hover:brightness-105 active:scale-95 disabled:opacity-50;
}

.rv-btn-ghost {
  @apply rounded-full px-5 py-2 text-sm text-gray-500 hover:bg-gray-100;
}

.rv-chip {
  @apply rounded-full border border-gray-200 bg-white px-3 py-1 text-gray-500 transition hover:border-mainColor;
}

.rv-chip.on {
  @apply border-mainColor bg-mainColor font-bold text-secColor;
}
</style>
