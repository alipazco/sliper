<script setup lang="ts">
const toast = useToast();
const coponCode = ref('');
const loading = ref(false);
const errorMSG = ref([]);
const props = defineProps(['coupon']);

// کدهای باشگاه مشتریان کاربر؛ با یک لمس اعمال می‌شن
const clubCoupons = ref([]);
onMounted(async () => {
  try {
    const club = await $fetch('/api/profile/club');
    clubCoupons.value = club?.coupons || [];
  } catch (e) { /* کاربر لاگین نیست یا باشگاه در دسترس نیست */ }
});
function useClubCode(c) {
  coponCode.value = c.code;
  checkCoupon();
}
async function checkCoupon() {

  if (coponCode.value === "" || coponCode.value === null) {
    toast.add({title:"ناززیی.. کد تخفیف را وارد کن."});
    return
  }
  try {
    loading.value = true
    const data = await $fetch('/api/cart/checkCoupon', {
      method: 'POST',
      body: { code: coponCode.value }
    })
    toast.add({title:'ناززززییی.... کدت کار کرد'})
    props.coupon.code = coponCode.value;
    props.coupon.percent = data.percentage;
  } catch (error) {
    errorMSG.value = Object.values(error.data.data.message).flat().toString();
    toast.add({title:`${errorMSG.value}`})

  }finally {
    loading.value = false
  }

}
</script>

<template>
  <div class="flex mb-1">
    <UInput color="pink" class="w-9/12" variant="outline" v-model="coponCode" placeholder="کد تخفیف داری" />

  <u-button v-if="!loading" @click="checkCoupon" class="mr-1 " color="pink" >
    اعمال کنم
  </u-button>
    <u-button loading v-else class="mr-1 " color="pink" >
    بررسی کنم
  </u-button>
  </div>
  <div v-if="clubCoupons.length && coupon.code !== clubCoupons[0].code" class="mb-2 flex flex-wrap gap-1">
    <button v-for="c in clubCoupons" :key="c.code" type="button" @click="useClubCode(c)"
            class="text-[11px] rounded-full border border-dashed border-cosColor bg-cosColor/10 text-secColor px-3 py-1">
      🎁 کد باشگاه شما: <b style="direction:ltr;display:inline-block">{{ c.code }}</b> ({{ c.percentage }}٪)
    </button>
  </div>
</template>

<style scoped>

</style>