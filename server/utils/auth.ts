import { timingSafeEqual, createHash } from 'node:crypto'
import type { H3Event } from 'h3'

interface AdminSession { admin?: boolean, loggedAt?: string }

function sessionConfig() {
  const password = useRuntimeConfig().sessionPassword
  if (!password || password.length < 32) {
    throw createError({ statusCode: 500, statusMessage: 'NUXT_SESSION_PASSWORD ausente ou com menos de 32 caracteres' })
  }
  return {
    name: 'frb-session',
    password,
    maxAge: 60 * 60 * 12, // 12h
    cookie: { httpOnly: true, sameSite: 'lax' as const, secure: !import.meta.dev, path: '/' },
  }
}

export const getAdminSession = (event: H3Event) => useSession<AdminSession>(event, sessionConfig())

export function checkPassword(input: string): boolean {
  const expected = useRuntimeConfig().adminPassword
  if (!expected) throw createError({ statusCode: 500, statusMessage: 'NUXT_ADMIN_PASSWORD não configurada' })
  const a = createHash('sha256').update(input).digest()
  const b = createHash('sha256').update(expected).digest()
  return timingSafeEqual(a, b)
}

export async function requireAdmin(event: H3Event) {
  const session = await getAdminSession(event)
  if (!session.data.admin) throw createError({ statusCode: 401, statusMessage: 'Não autorizado' })
  return session
}
