/** Protege as páginas do painel. A API /api/admin/** tem sua própria verificação no servidor. */
export default defineNuxtRouteMiddleware(async (to) => {
  if (to.path === '/admin/login') return
  try {
    const { admin } = await $fetch<{ admin: boolean }>('/api/auth/session')
    if (!admin) return navigateTo({ path: '/admin/login', query: { next: to.fullPath } })
  }
  catch {
    return navigateTo('/admin/login')
  }
})
