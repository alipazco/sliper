<script setup lang="ts">
import {numberFormat} from '~/utils/helper'

// کارت یک اسلیپرباکس (چند محصول با یک قیمت)
const props = defineProps<{ box: any }>()

const onSale = computed(() => !!props.box?.on_sale && (props.box?.discount_percent ?? 0) > 0)
const thumbs = computed(() => (props.box?.items ?? []).slice(0, 4))
</script>

<template>
  <NuxtLink :to="`/boxes/${box?.slug}`" class="btile group">
    <div class="relative aspect-square overflow-hidden rounded-2xl bg-gray-50">
      <img :src="box?.image || '/images/preloader.png'" :alt="box?.name || 'اسلیپرباکس'" loading="lazy"
           class="h-full w-full object-cover mix-blend-multiply transition duration-500 group-hover:scale-110">
      <span v-if="onSale" class="btile-badge">{{ box.discount_percent }}٪ تخفیف</span>
      <span v-else-if="box?.savings > 0" class="btile-badge btile-badge-save">{{ numberFormat(box.savings) }} ت صرفه‌جویی</span>
      <span v-if="box?.in_stock === false" class="btile-soldout">ناموجود</span>

      <div class="btile-thumbs">
        <img v-for="t in thumbs" :key="t.id" :src="t.product?.primary_image" :alt="t.product?.name" loading="lazy">
        <span v-if="box?.items_count" class="btile-count">{{ box.items_count }} قلم</span>
      </div>
    </div>
    <h3 class="mt-2 truncate px-1 text-base font-bold text-secColor">{{ box?.name }}</h3>
    <div class="flex items-baseline gap-2 px-1 pb-1">
      <span class="text-sm font-black" :class="onSale ? 'text-cosColor' : 'text-secColor'">{{ numberFormat(box?.final_price ?? box?.price) }} <small class="font-normal">تومان</small></span>
      <span v-if="onSale" class="text-xs text-secColor/45 line-through">{{ numberFormat(box?.regular_price) }}</span>
      <span v-else-if="box?.items_value > box?.final_price" class="text-xs text-secColor/45 line-through">{{ numberFormat(box?.items_value) }}</span>
    </div>
  </NuxtLink>
</template>

<style scoped>
.btile {
  @apply block rounded-3xl bg-white p-2 shadow-md shadow-gray-300/70 transition duration-300 hover:-translate-y-1 hover:shadow-xl;
}

.btile-badge {
  @apply absolute right-2 top-2 rounded-full bg-cosColor px-2 py-0.5 text-[11px] font-bold text-white shadow;
}

.btile-badge-save {
  @apply bg-mainColor text-secColor;
}

.btile-soldout {
  @apply absolute inset-x-0 top-1/2 bg-secColor/75 py-1 text-center text-xs text-white;
}

.btile-thumbs {
  @apply absolute inset-x-2 bottom-2 flex items-center gap-1 rounded-2xl bg-white/85 p-1 backdrop-blur;
}

.btile-thumbs img {
  @apply h-8 w-8 rounded-lg object-cover;
}

.btile-count {
  @apply mr-auto px-2 text-[11px] font-bold text-secColor;
}
</style>
