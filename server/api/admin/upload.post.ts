const ALLOWED = ['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml', 'image/avif', 'image/gif']
// Funções da Vercel aceitam corpo de até ~4.5 MB
const MAX_BYTES = 4 * 1024 * 1024

export default defineEventHandler(async (event) => {
  const parts = await readMultipartFormData(event)
  const file = parts?.find(p => p.name === 'file' && p.filename)
  if (!file) throw createError({ statusCode: 400, statusMessage: 'Arquivo ausente' })
  if (!file.type || !ALLOWED.includes(file.type)) throw createError({ statusCode: 415, statusMessage: 'Formato não suportado' })
  if (file.data.length > MAX_BYTES) throw createError({ statusCode: 413, statusMessage: 'Imagem maior que 4 MB' })

  const url = await saveMedia(file.filename!, file.data, file.type)
  return { url }
})
