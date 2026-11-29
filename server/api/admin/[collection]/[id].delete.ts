export default defineEventHandler(async (event) => {
  const collection = getRouterParam(event, 'collection')
  const id = getRouterParam(event, 'id')
  if (!isCollectionKey(collection)) throw createError({ statusCode: 404, statusMessage: 'Cadastro inexistente' })

  const removed = await mutateCollection(collection, (items) => {
    const index = items.findIndex(i => i.id === id)
    return index === -1 ? false : (items.splice(index, 1), true)
  })
  if (!removed) throw createError({ statusCode: 404, statusMessage: 'Item não encontrado' })
  return { ok: true }
})
