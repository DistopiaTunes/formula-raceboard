export default defineEventHandler(async (event) => {
  const session = await getAdminSession(event)
  return { admin: Boolean(session.data.admin), storage: usingBlob() ? 'vercel-blob' : 'local' }
})
