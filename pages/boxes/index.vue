<script setup lang="ts">
const { public: { apiBase } } = useRuntimeConfig()
const { data, pending } = await useFetch<any>(`${apiBase}/boxes`, { query: { limit: 60 } })
const boxes = computed(() => data.value?.data?.boxes ?? [])

useSeoMeta({
  title: 'اسلیپرباکس | ست‌های هدیه و کاپلی با یک قیمت | اسلیپر پاز',
  description: 'اسلیپرباکس‌های اسلیپر پاز؛ ست‌های کاپلی و هدیه‌ی دمپایی، جوراب و بیشتر با یک قیمت ویژه و ارسال سریع.',
})
useHead({ link: [{ rel: 'canonical', href: 'https://slipperpaz.ir/boxes' }] })
</script>

<template>
  <LayoutsHeader fixed="true"/>

  <u-container class="py-4">
    <p class="mb-2 text-xs text-gray-400">
      <nuxt-link to="/" class="hover:text-mainColor">خانه</nuxt-link> / <span class="text-mainColor">اسلیپرباکس</span>
    </p>
    <h1 class="mb-1 font-display text-3xl text-secColor">اسلیپرباکس</h1>
    <p class="mb-6 text-sm text-gray-500">چند محصول که کنار هم قشنگ‌ترن، با یک قیمت ویژه؛ هر قلم رو با رنگ و سایز دلخواه خودت انتخاب کن.</p>

    <div v-if="pending" class="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
      <USkeleton v-for="n in 4" :key="n" class="aspect-square w-full rounded-3xl"/>
    </div>

    <div v-else-if="boxes.length" class="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
      <BoxTile v-for="b in boxes" :key="b.id" :box="b"/>
    </div>

    <div v-else class="flex flex-col items-center gap-3 py-24 text-center">
      <p class="text-gray-400">هنوز اسلیپرباکسی منتشر نشده؛ به‌زودی برمی‌گردیم 🎁</p>
      <nuxt-link to="/products"><u-button color="yellow" class="rounded-full px-8 font-bold">مشاهده محصولات</u-button></nuxt-link>
    </div>
  </u-container>

  <LayoutsFooter/>
</template>
