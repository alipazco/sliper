<script setup lang="ts">
import { useModalStore } from '@/stores/cart.js'
import { numberFormat } from '~/utils/helper'

const route = useRoute()
const { public: { apiBase } } = useRuntimeConfig()
const { data, error } = await useFetch<any>(`${apiBase}/boxes/${route.params.slug}`)
if (error.value || !data.value?.data) {
  throw createError({ statusCode: 404, statusMessage: 'این اسلیپرباکس پیدا نشد', fatal: true })
}

const box = computed(() => data.value?.data)
const cart = useModalStore()
const toast = useToast()
const { authUser } = useAuth()

// انتخاب رنگ/سایز هر قلم: sel[box_item_id] = { color, size }
const sel = reactive<Record<number, { color: any; size: any }>>({})
watch(box, (b) => {
  for (const it of b?.items ?? []) {
    if (!sel[it.id]) sel[it.id] = { color: it.product?.colors?.[0] ?? null, size: null }
  }
}, { immediate: true })

function pickColor(it: any, color: any) {
  sel[it.id].color = color
  sel[it.id].size = null
}

const itemImage = (it: any) => sel[it.id]?.color?.image || it.product?.primary_image
const itemReady = (it: any) => !it.product?.has_variants || (!!sel[it.id]?.size && sel[it.id].size.quantity >= it.quantity)
const allReady = computed(() => !!box.value?.in_stock && (box.value?.items ?? []).every(itemReady))
const missing = computed(() => (box.value?.items ?? []).find((it: any) => !itemReady(it)))

const adding = ref(false)
async function addToCart() {
  if (!authUser.value) {
    toast.add({ title: 'برای خرید باکس اول وارد حسابت شو', color: 'red' })
    return navigateTo({ path: '/auth/login', query: { redirect: route.fullPath } })
  }
  if (!allReady.value) {
    toast.add({ title: missing.value ? `برای «${missing.value.product.name}» رنگ و سایز رو انتخاب کن` : 'این باکس فعلاً موجود نیست', color: 'red' })
    return
  }
  adding.value = true
  const res = await cart.addBox(box.value.id, (box.value.items as any[]).map((it) => ({
    box_item_id: it.id,
    product_color_id: sel[it.id].color?.id ?? null,
    product_size_id: sel[it.id].size?.id ?? null,
  })))
  adding.value = false
  if (!res.ok) {
    toast.add({ title: res.message, color: 'red' })
    return
  }
  toast.add({ title: `${box.value.name} به سبد خرید اضافه شد 🎁`, color: 'green' })
  cart.changeStatusModal()
  setTimeout(cart.changeStatusModal, 1500)
}

const seoDescription = computed(() => {
  const raw = box.value?.description?.replace(/\*\*/g, '')?.replace(/\s*\n\s*/g, ' ')?.trim()
  const fallback = `خرید ${box.value?.name} از اسلیپر پاز؛ چند محصول با یک قیمت ویژه و ارسال سریع.`
  if (!raw) return fallback
  return raw.length > 160 ? `${raw.slice(0, 157)}…` : raw
})
useSeoMeta({
  title: () => `${box.value?.name} | اسلیپرباکس | اسلیپر پاز`,
  description: () => seoDescription.value,
  ogTitle: () => box.value?.name,
  ogImage: () => box.value?.image,
})
useHead(() => ({
  link: [{ rel: 'canonical', href: `https://slipperpaz.ir/boxes/${encodeURIComponent(String(route.params.slug))}` }],
  script: [{
    key: 'box-schema', type: 'application/ld+json',
    innerHTML: JSON.stringify({
      '@context': 'https://schema.org', '@type': 'Product', name: box.value?.name, description: seoDescription.value,
      image: box.value?.image ? [box.value.image] : undefined,
      brand: { '@type': 'Brand', name: 'اسلیپر پاز' },
      offers: {
        '@type': 'Offer', priceCurrency: 'IRR', price: (box.value?.final_price ?? 0) * 10,
        availability: box.value?.in_stock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      },
    }),
  }],
}))
</script>

<template>
  <LayoutsHeader fixed="true"/>

  <u-container class="py-4 pb-32 lg:pb-10">
    <p class="mb-3 text-xs text-gray-400">
      <nuxt-link to="/" class="hover:text-mainColor">خانه</nuxt-link> /
      <nuxt-link to="/boxes" class="hover:text-mainColor">اسلیپرباکس</nuxt-link> /
      <span class="text-mainColor">{{ box?.name }}</span>
    </p>

    <div class="grid gap-6 lg:grid-cols-12">
      <!-- تصویر اصلی باکس -->
      <div class="lg:col-span-4">
        <div class="relative overflow-hidden rounded-3xl bg-white shadow-md shadow-gray-300/70">
          <img :src="box?.image" :alt="box?.name" class="aspect-square w-full object-cover">
          <span v-if="box?.on_sale" class="absolute right-3 top-3 rounded-full bg-cosColor px-3 py-1 text-xs font-bold text-white shadow">
            {{ box.discount_percent }}٪ تخفیف
          </span>
        </div>
      </div>

      <!-- اقلام و انتخاب رنگ/سایز -->
      <div class="lg:col-span-5">
        <span class="mb-1 inline-block rounded-full bg-mainColor/25 px-3 py-0.5 text-xs font-bold text-secColor">اسلیپرباکس · {{ box?.items_count }} قلم</span>
        <h1 class="font-display text-2xl leading-snug text-secColor md:text-3xl">{{ box?.name }}</h1>
        <p v-if="box?.description" class="mt-2 whitespace-pre-line text-sm leading-loose text-gray-500">{{ box.description }}</p>

        <h2 class="mb-3 mt-6 text-sm font-extrabold text-secColor">داخل این باکس:</h2>
        <div class="space-y-3">
          <div v-for="it in box?.items" :key="it.id" class="rounded-3xl border border-gray-100 bg-white p-3">
            <div class="flex gap-3">
              <img :src="itemImage(it)" :alt="it.product.name" class="h-20 w-20 flex-shrink-0 rounded-2xl border border-gray-100 object-cover">
              <div class="min-w-0 flex-1">
                <NuxtLink :to="`/products/${it.product.slug}`" class="block truncate font-bold text-secColor hover:text-mainColor">
                  {{ it.product.name }}
                </NuxtLink>
                <p class="mt-0.5 text-xs text-gray-400">
                  <span v-if="it.quantity > 1">{{ it.quantity }} عدد · </span>ارزش جداگانه: {{ numberFormat(it.product.final_price) }} تومان
                </p>
                <p v-if="!it.product.has_variants && it.product.total_quantity < it.quantity" class="mt-1 text-xs text-cosColor">ناموجود</p>
              </div>
            </div>

            <template v-if="it.product.has_variants">
              <div class="mt-3 flex flex-wrap items-center gap-2">
                <span class="text-xs font-bold text-secColor">رنگ:</span>
                <button v-for="c in it.product.colors" :key="c.id" type="button" :title="c.name"
                        class="h-8 w-8 rounded-full border-2 transition hover:scale-110"
                        :class="sel[it.id]?.color?.id === c.id ? 'scale-110 border-mainColor shadow-md' : 'border-gray-200'"
                        :style="{ background: c.color_code }" @click="pickColor(it, c)"/>
                <span class="text-xs text-gray-400">{{ sel[it.id]?.color?.name }}</span>
              </div>
              <div class="mt-3 flex flex-wrap items-center gap-2">
                <span class="text-xs font-bold text-secColor">سایز:</span>
                <button v-for="s in sel[it.id]?.color?.sizes ?? []" :key="s.id" type="button"
                        :disabled="s.quantity < it.quantity"
                        class="h-9 min-w-[40px] rounded-xl border-2 px-2 text-sm font-bold transition"
                        :class="s.quantity < it.quantity
                          ? 'cursor-not-allowed border-gray-200 text-gray-400 line-through opacity-40'
                          : sel[it.id]?.size?.id === s.id
                            ? 'border-mainColor bg-mainColor text-white shadow-md'
                            : 'border-gray-200 bg-white text-secColor hover:border-mainColor'"
                        @click="sel[it.id].size = s">
                  {{ s.size }}
                </button>
              </div>
            </template>
          </div>
        </div>
      </div>

      <!-- قیمت واحد و خرید -->
      <div class="buybox lg:col-span-3">
        <div class="text-center">
          <p v-if="box?.items_value > box?.final_price" class="text-xs text-gray-400">
            قیمت جداگانه: <span class="line-through">{{ numberFormat(box.items_value) }}</span> تومان
          </p>
          <p v-if="box?.on_sale" class="text-xs text-gray-400 line-through">{{ numberFormat(box.regular_price) }} تومان</p>
          <p class="text-2xl font-extrabold lg:text-3xl" :class="box?.on_sale ? 'text-cosColor' : 'text-mainColor'">
            {{ numberFormat(box?.final_price) }} <span class="text-xs font-medium text-secColor/60">تومان</span>
          </p>
          <p v-if="box?.savings > 0" class="mt-1 inline-block rounded-full bg-green-100 px-3 py-0.5 text-xs font-bold text-green-700">
            {{ numberFormat(box.savings) }} تومان صرفه‌جویی
          </p>
        </div>

        <p v-if="missing && box?.in_stock" class="mt-3 rounded-xl bg-amber-500/90 px-3 py-2 text-center text-xs font-medium text-amber-100 lg:bg-amber-600/30 lg:text-amber-200">
          برای «{{ missing.product.name }}» رنگ و سایز رو انتخاب کن
        </p>
        <p v-if="box && !box.in_stock" class="mt-3 rounded-xl bg-red-50 px-3 py-2 text-center text-xs text-red-500">این باکس فعلاً ناموجود است</p>

        <u-button block size="lg" :loading="adding" :disabled="!box?.in_stock"
                  :class="box?.on_sale ? 'bg-cosColor' : 'bg-mainColor'"
                  class="mt-3 rounded-2xl text-sm font-bold shadow-lg shadow-mainColor/20 transition-transform active:scale-95 sm:text-base"
                  @click="addToCart">
          🎁 افزودن باکس به سبد خرید
        </u-button>
        <ul class="mt-4 hidden space-y-2 text-sm text-secColor/80 lg:block">
          <li>🚚 ارسال سریع تا درب منزل</li>
          <li>✨ کادو‌پیچ مجلسی</li>
          <li>🛡️ پشتیبانی اختصاصی اسلیپر پاز</li>
        </ul>
      </div>
    </div>
  </u-container>

  <LayoutsFooter/>
</template>

<style scoped>
.buybox {
  @apply fixed inset-x-0 bottom-14 z-20 w-full max-w-full border-t border-gray-100 bg-white/95 px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-3 backdrop-blur
  lg:static lg:w-auto lg:max-w-none lg:self-start lg:rounded-3xl lg:bg-white lg:px-5 lg:pb-5 lg:shadow-xl lg:shadow-mainColor/5 lg:ring-1 lg:ring-black/5 lg:sticky lg:top-24;
}
</style>
