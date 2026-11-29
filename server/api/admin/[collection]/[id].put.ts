export default defineEventHandler(async (event) => {
  const collection = getRouterParam(event, 'collection')
  const id = getRouterParam(event, 'id')
  if (!isCollectionKey(collection)) throw createError({ statusCode: 404, statusMessage: 'Cadastro inexistente' })

  const { data, errors } = sanitizeItem(collection, await readBody(event))
  if (errors.length) throw createError({ statusCode: 422, statusMessage: errors.join(' · ') })

  const updated = await mutateCollection(collection, (items) => {
    const index = items.findIndex(i => i.id === id)
    if (index === -1) return null
    items[index] = { ...items[index]!, ...data, updatedAt: new Date().toISOString() }
    return items[index]
  })
  if (!updated) throw createError({ statusCode: 404, statusMessage: 'Item não encontrado' })
  return updated
})
