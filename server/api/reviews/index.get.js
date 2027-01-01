// لیست نظرات تأییدشده‌ی یک محصول (+ نظر خود کاربر وارد شده، حتی در انتظار تأیید)
export default defineEventHandler(async (event) => {
    const { slug, page, with_photos } = getQuery(event)
    const { public: { apiBase } } = useRuntimeConfig()
    const token = getCookie(event, 'token')
    try {
        const data = await $fetch(`${apiBase}/products/${encodeURIComponent(String(slug))}/reviews`, {
            query: { page: page || 1, with_photos: with_photos === 'true' ? 'true' : undefined },
            headers: { Accept: 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        })
        return data.data
    } catch (error) {
        throw createError({ statusCode: error.response?.status || 500, data: error.data })
    }
})
