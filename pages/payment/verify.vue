<script setup>
import { useModalStore } from "~/stores/cart"

const route = useRoute()
const cart = useModalStore()

const state = ref('loading') // loading | success | failed
const message = ref('')
const refNumber = ref(null)
const nextCoupon = ref(null)
const toast = useToast()
const fmt = (n) => Number(n || 0).toLocaleString('fa-IR')
async function copyCode() {
  try { await navigator.clipboard.writeText(nextCoupon.value.code); toast.add({ title: 'کد کپی شد ✨' }) } catch {}
}

onMounted(async () => {
  const { trackId, success, status } = route.query

  if (!trackId) {
    state.value = 'failed'
    message.value = 'اطلاعات پرداخت ناقص است'
    return
  }

  try {
    const data = await $fetch('/api/payment/verify', {
      method: 'POST',
      body: {
        track_id: Number(trackId),
        success: Number(success ?? 0),
        status: status ? Number(status) : null,
      }
    })

    if (data?.status) {
      state.value = 'success'
      refNumber.value = data.refNumber
      nextCoupon.value = data.next_coupon || null
      cart.clear()
      await cart.fetchFromServer()
    } else {
      state.value = 'failed'
      message.value = data?.error || 'پرداخت ناموفق بود'
    }
  } catch (error) {
    state.value = 'failed'
    const backendMessage = error.data?.data?.message
    message.value = backendMessage?.error?.[0] || (typeof backendMessage === 'string' ? backendMessage : null) || 'خطا در بررسی وضعیت پرداخت'
  }
})
</script>

<template>
  <div class="min-h-[60vh] flex items-center justify-center px-4">
    <div class="max-w-md w-full text-center bg-white rounded-3xl shadow-xl border border-gray-100 p-8">

      <div v-if="state === 'loading'" class="flex flex-col items-center gap-4">
        <div class="w-12 h-12 border-4 border-mainColor border-t-transparent rounded-full animate-spin"></div>
        <p class="text-gray-500">در حال بررسی وضعیت پرداخت...</p>
      </div>

      <div v-else-if="state === 'success'" class="flex flex-col items-center gap-4">
        <div class="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center">
          <UIcon name="i-heroicons-check-circle" class="w-10 h-10 text-green-500" />
        </div>
        <h2 class="text-lg font-bold text-secColor">پرداخت با موفقیت انجام شد 🎉</h2>
        <p v-if="refNumber" class="text-xs text-gray-400">کد پیگیری: {{ refNumber }}</p>
        <div v-if="nextCoupon" class="w-full rounded-2xl border-2 border-dashed border-cosColor bg-cosColor/5 p-4 text-right">
          <p class="text-sm font-bold text-secColor">🎁 هدیه باشگاه مشتریان برای خرید بعدی</p>
          <p class="text-xs text-gray-500 mt-1">{{ fmt(nextCoupon.percentage) }}٪ تخفیف شخصی شما · سطح {{ nextCoupon.tier }} · ۳۰ روز اعتبار</p>
          <button @click="copyCode" class="mt-3 w-full font-mono font-bold tracking-widest text-lg bg-mainColor rounded-xl py-2 text-secColor" style="direction:ltr">{{ nextCoupon.code }}</button>
          <NuxtLink to="/profile/club" class="block text-center text-xs text-gray-400 hover:text-mainColor mt-2">مشاهده باشگاه مشتریان</NuxtLink>
        </div>
        <NuxtLink to="/profile/order" class="mt-2 px-6 py-2.5 bg-secColor text-white rounded-xl text-sm font-bold hover:opacity-90 transition">
          مشاهده سفارش‌ها
        </NuxtLink>
        <NuxtLink to="/" class="text-xs text-gray-400 hover:text-mainColor transition">بازگشت به فروشگاه</NuxtLink>
      </div>

      <div v-else class="flex flex-col items-center gap-4">
        <div class="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center">
          <UIcon name="i-heroicons-x-circle" class="w-10 h-10 text-red-500" />
        </div>
        <h2 class="text-lg font-bold text-secColor">پرداخت ناموفق بود</h2>
        <p class="text-xs text-gray-400">{{ message }}</p>
        <NuxtLink to="/" class="mt-2 px-6 py-2.5 bg-secColor text-white rounded-xl text-sm font-bold hover:opacity-90 transition">
          بازگشت به فروشگاه
        </NuxtLink>
      </div>

    </div>
  </div>
</template>
