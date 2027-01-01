// ثبت نظر (متن + امتیاز + حداکثر ۴ عکس): فقط کاربر واردشده
export default defineEventHandler(async (event) => {
    const token = getCookie(event, 'token')
    if (!token) throw createError({ statusCode: 401, message: 'برای ثبت نظر اول وارد حسابت شو' })

    const { slug } = getQuery(event)
    const parts = await readMultipartFormData(event)
    if (!parts?.length) throw createError({ statusCode: 400, message: 'اطلاعاتی ارسال نشد' })

    const { public: { apiBase } } = useRuntimeConfig()
    const form = new FormData()
    for (const part of parts) {
        if (!part.name) continue
        if (part.filename) form.append(part.name, new Blob([part.data], { type: part.type || 'application/octet-stream' }), part.filename)
        else form.append(part.name, part.data.toString('utf-8'))
    }

    try {
        const data = await $fetch(`${apiBase}/products/${encodeURIComponent(String(slug))}/reviews`, {
            method: 'POST', body: form,
            headers: { Accept: 'application/json', Authorization: `Bearer ${token}` },
        })
        return data.data
    } catch (error) {
        throw createError({ statusCode: error.response?.status || 500, data: error.data })
    }
})
