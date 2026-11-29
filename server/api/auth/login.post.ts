const attempts = new Map<string, { count: number, until: number }>()

export default defineEventHandler(async (event) => {
  const ip = getRequestIP(event, { xForwardedFor: true }) ?? 'local'
  const now = Date.now()
  const entry = attempts.get(ip)
  if (entry && entry.until > now && entry.count >= 5) {
    throw createError({ statusCode: 429, statusMessage: 'Muitas tentativas. Aguarde alguns minutos.' })
  }

  const { password } = await readBody<{ password?: string }>(event)
  if (typeof password !== 'string' || !checkPassword(password)) {
    attempts.set(ip, { count: (entry && entry.until > now ? entry.count : 0) + 1, until: now + 5 * 60_000 })
    throw createError({ statusCode: 401, statusMessage: 'Senha incorreta' })
  }

  attempts.delete(ip)
  const session = await getAdminSession(event)
  await session.update({ admin: true, loggedAt: new Date().toISOString() })
  return { ok: true }
})
