/** Serve imagens de um Blob privado (ou do armazenamento local em dev). */
export default defineEventHandler(async (event) => {
  const pathname = getRouterParam(event, 'path') ?? ''
  const media = await readMedia(decodeURIComponent(pathname))
  if (!media) throw createError({ statusCode: 404, statusMessage: 'Imagem não encontrada' })

  setResponseHeaders(event, {
    'content-type': media.contentType,
    'cache-control': 'public, max-age=31536000, immutable',
    'x-content-type-options': 'nosniff',
  })
  if (media.contentType === 'image/svg+xml') setResponseHeader(event, 'content-security-policy', "default-src 'none'; style-src 'unsafe-inline'")
  return media.stream
})
