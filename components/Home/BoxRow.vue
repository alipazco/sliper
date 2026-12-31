<script setup lang="ts">
// ردیف اسلیپرباکس‌ها در صفحه‌ی اصلی
defineProps<{ boxes: any[] }>()
</script>

<template>
  <section v-if="boxes?.length" v-reveal class="boxrow">
    <div class="flex items-end justify-between gap-3 px-1 pb-3">
      <div>
        <span class="boxrow-kicker">یک قیمت، چند هدیه‌ی دوست‌داشتنی</span>
        <h2 class="font-display text-2xl text-secColor sm:text-3xl">اسلیپرباکس</h2>
      </div>
      <NuxtLink to="/boxes" class="boxrow-link">
        مشاهده همه
        <UIcon name="material-symbols:arrow-back-rounded"/>
      </NuxtLink>
    </div>

    <div class="no-scrollbar -mx-3 flex snap-x snap-mandatory gap-3 overflow-x-auto px-3 pb-4 sm:mx-0 sm:px-0">
      <div v-for="(b, i) in boxes" :key="b.id" v-reveal="Math.min(i, 5) * 70"
           class="w-[60%] shrink-0 snap-start sm:w-[36%] md:w-[28%] lg:w-[22%]">
        <BoxTile :box="b"/>
      </div>
    </div>
  </section>
</template>

<style scoped>
.boxrow {
  @apply my-6 rounded-[2rem] bg-white/60 p-3 backdrop-blur sm:p-5;
}

.boxrow-kicker {
  @apply mb-1 inline-block rounded-full bg-mainColor/25 px-3 py-0.5 text-xs font-bold text-secColor;
}

.boxrow-link {
  @apply inline-flex items-center gap-1 text-sm text-slate-600 transition hover:text-secColor;
}
</style>
