const attempts = new Map()
export async function POST({ request, session, clientAddress }) {
  const data = await request.json().catch(() => null)
  if (data?.logout) {
    session.destroy()
    return Response.json({ ok: true })
  }
  const username = process.env.ADMIN_USER || import.meta.env.ADMIN_USER || import.meta.env.PUBLIC_ADMIN_USER
  const password =
    process.env.ADMIN_PASSWORD || import.meta.env.ADMIN_PASSWORD || import.meta.env.PUBLIC_ADMIN_PASSWORD
  if (!username || !password)
    return Response.json({ error: 'Sign-in requires server configuration.' }, { status: 503 })
  const now = Date.now()
  for (const [address, state] of attempts) if (state.until < now) attempts.delete(address)
  const state = attempts.get(clientAddress) || { count: 0, until: now + 60000 }
  if (++state.count > 8)
    return Response.json({ error: 'Please wait a minute before signing in.' }, { status: 429 })
  attempts.set(clientAddress, state)
  if (data?.user !== username || data?.pass !== password)
    return Response.json({ error: 'Incorrect username or password.' }, { status: 401 })
  attempts.delete(clientAddress)
  await session.regenerate()
  session.set('adminUntil', now + 8 * 3600000)
  return Response.json({ ok: true })
}
