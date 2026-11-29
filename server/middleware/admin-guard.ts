/** Protege todas as rotas /api/admin/** com a sessão do painel. */
export default defineEventHandler(async (event) => {
  if (event.path.startsWith('/api/admin')) await requireAdmin(event)
})
