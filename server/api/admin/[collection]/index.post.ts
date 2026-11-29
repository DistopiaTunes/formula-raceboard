import { randomUUID } from 'node:crypto'

export default defineEventHandler(async (event) => {
  const collection = getRouterParam(event, 'collection')
  if (!isCollectionKey(collection)) throw createError({ statusCode: 404, statusMessage: 'Cadastro inexistente' })

  const { data, errors } = sanitizeItem(collection, await readBody(event))
  if (errors.length) throw createError({ statusCode: 422, statusMessage: errors.join(' · ') })

  const now = new Date().toISOString()
  const item: BaseItem = { ...data, id: randomUUID(), createdAt: now, updatedAt: now }
  await mutateCollection(collection, items => items.push(item))
  return item
})
