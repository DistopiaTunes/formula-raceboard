import { promises as fs } from 'node:fs'
import { dirname, join, normalize, sep } from 'node:path'
import { randomUUID } from 'node:crypto'
import { BlobNotFoundError, BlobPreconditionFailedError, get, put } from '@vercel/blob'
import type { BaseItem, CollectionKey, RaceData } from '#shared/utils/collections'

/**
 * Armazenamento em Vercel Blob.
 *
 * Cada cadastro é um único JSON em `db/<collection>.json`.
 * Gravações usam o ETag (ifMatch) para não sobrescrever uma edição concorrente.
 * Imagens ficam em `media/`.
 *
 * Sem credenciais do Blob (desenvolvimento local), tudo é salvo em `.data/blob/`.
 */

interface CollectionFile { items: BaseItem[], updatedAt: string | null }

const LOCAL_ROOT = join(process.cwd(), '.data', 'blob')

/**
 * A Vercel conecta o store de duas formas: token fixo (BLOB_READ_WRITE_TOKEN)
 * ou OIDC automático (BLOB_STORE_ID + token OIDC do deploy). O SDK aceita as duas.
 */
export const usingBlob = () => Boolean(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID)

function blobAccess(): 'public' | 'private' {
  return useRuntimeConfig().blobAccess === 'private' ? 'private' : 'public'
}

function localPath(pathname: string) {
  const full = normalize(join(LOCAL_ROOT, pathname))
  if (!full.startsWith(LOCAL_ROOT + sep)) throw createError({ statusCode: 400, statusMessage: 'Caminho inválido' })
  return full
}

async function readJson<T>(pathname: string): Promise<{ data: T | null, etag?: string }> {
  if (!usingBlob()) {
    try {
      return { data: JSON.parse(await fs.readFile(localPath(pathname), 'utf8')) }
    }
    catch (e: any) {
      if (e.code === 'ENOENT') return { data: null }
      throw e
    }
  }

  try {
    const res = await get(pathname, { access: blobAccess(), useCache: false })
    if (!res || res.statusCode !== 200) return { data: null }
    const text = await new Response(res.stream).text()
    return { data: JSON.parse(text), etag: res.blob.etag }
  }
  catch (e) {
    if (e instanceof BlobNotFoundError) return { data: null }
    throw e
  }
}

async function writeJson(pathname: string, data: unknown, etag?: string) {
  const body = JSON.stringify(data, null, 2)
  if (!usingBlob()) {
    const file = localPath(pathname)
    await fs.mkdir(dirname(file), { recursive: true })
    await fs.writeFile(file, body, 'utf8')
    return
  }
  await put(pathname, body, {
    access: blobAccess(),
    contentType: 'application/json',
    addRandomSuffix: false,
    allowOverwrite: true,
    cacheControlMaxAge: 60,
    ...(etag ? { ifMatch: etag } : {}),
  })
}

const collectionPath = (key: CollectionKey) => `db/${key}.json`

export async function readCollection(key: CollectionKey) {
  const { data, etag } = await readJson<CollectionFile>(collectionPath(key))
  return { file: data ?? { items: structuredClone(SEED[key] ?? []), updatedAt: null }, etag }
}

export async function readAllCollections(): Promise<RaceData> {
  const entries = await Promise.all(
    COLLECTION_KEYS.map(async key => [key, (await readCollection(key)).file.items] as const),
  )
  return Object.fromEntries(entries) as RaceData
}

const MAX_ATTEMPTS = 7
const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

/**
 * Lê, aplica `fn` e grava. Se o ETag divergir — outra gravação no meio do caminho,
 * ou o Blob ainda devolvendo a versão anterior logo após uma escrita — relê e
 * tenta de novo com espera crescente (~0,2 s → ~6 s no total).
 */
export async function mutateCollection<R>(key: CollectionKey, fn: (items: BaseItem[]) => R): Promise<R> {
  for (let attempt = 1; ; attempt++) {
    const { file, etag } = await readCollection(key)
    const result = fn(file.items)
    try {
      await writeJson(collectionPath(key), { items: file.items, updatedAt: new Date().toISOString() }, etag)
      return result
    }
    catch (e) {
      if (!(e instanceof BlobPreconditionFailedError)) throw e
      if (attempt >= MAX_ATTEMPTS) {
        throw createError({ statusCode: 409, statusMessage: 'O cadastro estava sendo atualizado. Tente salvar novamente.' })
      }
      await sleep(100 * 2 ** attempt + Math.random() * 100)
    }
  }
}

/* ---------- Mídia ---------- */

function slugify(name: string) {
  return name.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9.]+/g, '-').replace(/^-+|-+$/g, '').slice(-80) || 'arquivo'
}

/** Salva uma imagem e devolve a URL pública para usar no site */
export async function saveMedia(filename: string, data: Buffer, contentType: string): Promise<string> {
  if (!usingBlob()) {
    const pathname = `media/${randomUUID().slice(0, 8)}-${slugify(filename)}`
    const file = localPath(pathname)
    await fs.mkdir(dirname(file), { recursive: true })
    await fs.writeFile(file, data)
    return `/api/media/${pathname}`
  }

  const blob = await put(`media/${slugify(filename)}`, data, {
    access: blobAccess(),
    contentType,
    addRandomSuffix: true,
  })
  // Blob público: URL direta da CDN. Privado: servido pelo nosso proxy.
  return blobAccess() === 'public' ? blob.url : `/api/media/${blob.pathname}`
}

export async function readMedia(pathname: string): Promise<{ stream: ReadableStream | Buffer, contentType: string } | null> {
  if (!pathname.startsWith('media/')) return null

  if (!usingBlob()) {
    try {
      const data = await fs.readFile(localPath(pathname))
      const ext = pathname.split('.').pop()?.toLowerCase()
      const types: Record<string, string> = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', svg: 'image/svg+xml', gif: 'image/gif', avif: 'image/avif' }
      return { stream: data, contentType: types[ext ?? ''] ?? 'application/octet-stream' }
    }
    catch { return null }
  }

  try {
    const res = await get(pathname, { access: blobAccess() })
    if (!res || res.statusCode !== 200) return null
    return { stream: res.stream, contentType: res.blob.contentType }
  }
  catch (e) {
    if (e instanceof BlobNotFoundError) return null
    throw e
  }
}
