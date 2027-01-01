<script setup>
definePageMeta({ layout: 'profile' })
useHead({ title: 'باشگاه مشتریان اسلیپرپاز' })
const toast = useToast()
const { data: club, pending } = await useFetch('/api/profile/club', { key: 'club' })

const fmt = (n) => Number(n || 0).toLocaleString('fa-IR')
const daysLeft = (iso) => Math.max(0, Math.ceil((new Date(iso) - Date.now()) / 86400000))
const TIER_STYLE = {
  bronze: { ring: '#b87333', bg: 'linear-gradient(135deg,#f3d9bd,#d9a066)', icon: '🥉' },
  silver: { ring: '#8e99a8', bg: 'linear-gradient(135deg,#eef1f5,#b8c2cf)', icon: '🥈' },
  gold:   { ring: '#ffbe33', bg: 'linear-gradient(135deg,#fff1c2,#ffbe33)', icon: '🥇' },
}
const style = computed(() => TIER_STYLE[club.value?.tier?.key] || TIER_STYLE.bronze)

async function copy(code) {
  try { await navigator.clipboard.writeText(code); toast.add({ title: 'کد کپی شد ✨' }) }
  catch { toast.add({ title: code }) }
}
</script>

<template>
  <div v-if="club" class="club space-y-5">
    <!-- کارت سطح -->
    <section class="club-card" :style="{ background: style.bg, borderColor: style.ring }">
      <div class="flex items-start justify-between gap-3">
        <div>
          <p class="text-xs text-secColor/70">سطح شما در باشگاه مشتریان</p>
          <h1 class="text-2xl font-bold text-secColor mt-1">{{ style.icon }} {{ club.tier.label }}</h1>
          <p class="text-sm text-secColor/80 mt-2">بعد از هر خرید، {{ fmt(club.tier.percent) }}٪ تخفیف برای خرید بعدی هدیه می‌گیرید</p>
        </div>
        <div class="text-left shrink-0">
          <p class="text-[11px] text-secColor/70">مجموع خرید شما</p>
          <p class="font-bold text-secColor">{{ fmt(club.lifetime_spend) }} <span class="text-[11px]">تومان</span></p>
          <p class="text-[11px] text-secColor/70 mt-1">{{ fmt(club.orders_count) }} سفارش موفق</p>
        </div>
      </div>

      <div v-if="club.next_tier" class="mt-5">
        <div class="h-2.5 rounded-full bg-white/60 overflow-hidden">
          <div class="h-full rounded-full bg-secColor transition-all" :style="{ width: club.progress + '%' }"></div>
        </div>
        <p class="text-xs text-secColor mt-2">
          {{ fmt(club.next_tier.remaining) }} تومان تا سطح <b>{{ club.next_tier.label }}</b> ({{ fmt(club.next_tier.percent) }}٪ تخفیف)
        </p>
      </div>
      <p v-else class="text-xs text-secColor mt-4">🎉 شما در بالاترین سطح باشگاه هستید</p>
    </section>

    <!-- کد خرید بعدی -->
    <section>
      <h2 class="club-h">🎁 کد تخفیف خرید بعدی شما</h2>
      <div v-if="club.coupons.length" class="grid gap-3 sm:grid-cols-2">
        <div v-for="c in club.coupons" :key="c.code" class="coupon">
          <div class="coupon-pct">{{ fmt(c.percentage) }}٪<small>تخفیف</small></div>
          <div class="flex-1 min-w-0">
            <button class="coupon-code" @click="copy(c.code)" title="کپی">{{ c.code }}</button>
            <p class="text-[11px] text-gray-500 mt-1">{{ fmt(daysLeft(c.expires_at)) }} روز دیگر معتبر است · فقط برای شما · یک‌بار مصرف</p>
          </div>
          <NuxtLink to="/cart" class="coupon-use">استفاده در سبد</NuxtLink>
        </div>
      </div>
      <div v-else class="empty">
        هنوز کدی ندارید. بعد از هر خرید موفق، یک کد تخفیف شخصی برای خرید بعدی‌تان اینجا ساخته می‌شود
        (اعتبار {{ fmt(club.valid_days) }} روز).
        <NuxtLink to="/" class="underline">شروع خرید</NuxtLink>
      </div>
    </section>

    <!-- سطح‌ها -->
    <section>
      <h2 class="club-h">سطح‌های باشگاه</h2>
      <div class="grid gap-3 md:grid-cols-3">
        <div v-for="t in club.tiers" :key="t.key" class="tier" :class="{ 'tier-on': t.key === club.tier.key }"
             :style="t.key === club.tier.key ? { borderColor: TIER_STYLE[t.key].ring } : {}">
          <p class="font-bold text-secColor">{{ TIER_STYLE[t.key].icon }} {{ t.label }}</p>
          <p class="text-[11px] text-gray-500 mb-2">
            {{ t.min_spend ? `از ${fmt(t.min_spend)} تومان خرید` : 'از اولین خرید' }}
          </p>
          <ul class="text-xs text-gray-600 space-y-1">
            <li v-for="p in t.perks" :key="p">✓ {{ p }}</li>
          </ul>
        </div>
      </div>
      <p class="text-[11px] text-gray-400 mt-3">مجموع خرید بر اساس سفارش‌های پرداخت‌شده (بدون هزینه ارسال و بدون سفارش‌های لغو/مرجوعی) حساب می‌شود.</p>
    </section>
  </div>
  <div v-else-if="pending" class="p-10 text-center text-gray-400">در حال بارگذاری...</div>
</template>

<style scoped>
.club-card { @apply rounded-3xl p-5 border-2 shadow-sm; }
.club-h { @apply font-bold text-secColor mb-3; }
.coupon { @apply flex items-center gap-3 bg-white rounded-2xl p-3 border border-dashed border-cosColor shadow-sm; }
.coupon-pct { @apply w-16 h-16 shrink-0 rounded-2xl bg-cosColor text-white font-bold text-xl flex flex-col items-center justify-center leading-none; }
.coupon-pct small { @apply text-[10px] font-normal mt-1; }
.coupon-code { @apply font-mono font-bold tracking-widest text-secColor text-base bg-mainColor/30 rounded-lg px-2 py-1 cursor-pointer; direction: ltr; }
.coupon-use { @apply shrink-0 text-xs bg-secColor text-white rounded-xl px-3 py-2 hover:opacity-90; }
.empty { @apply bg-white rounded-2xl border border-gray-100 p-4 text-sm text-gray-600 leading-7; }
.tier { @apply bg-white rounded-2xl p-4 border-2 border-gray-100; }
.tier-on { @apply shadow-md; }
</style>
