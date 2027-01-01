export default defineEventHandler(async (event) => {
    const token = getCookie(event, 'token')
    if (!token) throw createError({ statusCode: 401, message: 'ابتدا وارد شوید' })
    const { slug } = getQuery(event)
    const { public: { apiBase } } = useRuntimeConfig()
    try {
        const data = await $fetch(`${apiBase}/products/${encodeURIComponent(String(slug))}/reviews/mine`, {
            method: 'DELETE', headers: { Accept: 'application/json', Authorization: `Bearer ${token}` },
        })
        return data.data
    } catch (error) {
        throw createError({ statusCode: error.response?.status || 500, data: error.data })
    }
})
