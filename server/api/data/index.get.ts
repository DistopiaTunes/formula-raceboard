/** Leitura pública de todos os cadastros (o site inteiro usa esta rota). */
export default defineEventHandler(async () => {
  return await readAllCollections()
})
