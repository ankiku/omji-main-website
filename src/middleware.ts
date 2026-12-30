import { defineMiddleware } from 'astro:middleware'
import { SITE_CONFIG } from './lib/site-config'
export const onRequest = defineMiddleware(async (context, next) => {
  const { request, url, session } = context
  const path = url.pathname.replace(/\/+$/, '') || '/'
  const target = new URL(SITE_CONFIG.siteUrl)
  const host = request.headers.get('host')?.split(':')[0]
  const productionHosts = ['omjiconstruction.in', 'www.omjiconstruction.in']
  if (
    host &&
    productionHosts.includes(host) &&
    productionHosts.includes(target.hostname) &&
    (host !== target.hostname || request.headers.get('x-forwarded-proto') === 'http')
  ) {
    return context.redirect(target.origin + url.pathname + url.search, 308)
  }
  if (url.pathname !== path && path.startsWith('/') && !path.startsWith('//') && request.method === 'GET')
    return context.redirect(path + url.search, 301)
  const api = path.startsWith('/api/')
  const hidden = api || /^\/(admin|report|verify)(\/|$)/.test(path)
  const openApi =
    (request.method === 'POST' && ['/api/login', '/api/analytics', '/api/contacts'].includes(path)) ||
    (request.method === 'GET' && path === '/api/certificates' && !!url.searchParams.get('certId'))
  if (hidden && !path.startsWith('/verify') && path !== '/admin' && !openApi) {
    const expires = await session?.get('adminUntil')
    if (typeof expires !== 'number' || expires <= Date.now())
      return api
        ? Response.json(
            { error: 'Sign in required' },
            { status: 401, headers: { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } },
          )
        : context.redirect('/admin', 303)
  }
  const res = await next()
  if (hidden) {
    res.headers.set('X-Robots-Tag', 'noindex, nofollow')
    res.headers.set('Cache-Control', 'private, no-store')
  }
  if (
    !hidden &&
    res.body &&
    res.status === 200 &&
    request.method === 'GET' &&
    res.headers.get('Content-Type')?.match(/text\/html|application\/xml/)
  ) {
    res.headers.append('Vary', 'Accept-Encoding')
    if (
      !res.headers.has('Content-Encoding') &&
      /\bgzip\b(?!\s*;\s*q=0(?:,|$))/.test(request.headers.get('accept-encoding') || '')
    ) {
      const headers = new Headers(res.headers)
      headers.set('Content-Encoding', 'gzip')
      headers.delete('Content-Length')
      return new Response(res.body.pipeThrough(new CompressionStream('gzip')), {
        headers,
        status: res.status,
      })
    }
  }
  return res
})
