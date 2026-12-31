// Run against the local build by default. Use a staging origin with its real CMS before release.
import { local } from './local.mjs'
import { readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { request } from 'node:http'
import assert from 'node:assert/strict'
const { canonicalPaths, cmsArticles } = JSON.parse(
  await readFile(new URL('./public-paths.json', import.meta.url), 'utf8'),
)
const canonical = new URL(process.env.PUBLIC_SITE_URL || 'https://www.omjiconstruction.in').origin
const server = process.env.OMJI_CHECK_URL ? undefined : await local()
const origin = server?.url || new URL(process.env.OMJI_CHECK_URL).origin
const problems = []
async function get(path, expected = 200) {
  const response = await fetch(origin + path, { redirect: 'manual', signal: AbortSignal.timeout(15000) })
  assert.equal(response.status, expected, path + ' returned ' + response.status)
  return response
}
async function extract(path) {
  const xml = await (await get(path)).text()
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => {
    const url = new URL(m[1])
    assert.equal(url.origin, canonical)
    return url.pathname
  })
}
async function expectRedirect(source, target) {
  const response = await get(source, 301)
  const destination = new URL(response.headers.get('location'), origin)
  assert.equal(destination.pathname + destination.search, target, source)
}
async function verifyPage(path) {
  const html = await (await get(path)).text()
  assert.match(html, /<h1[\s>]/)
  assert.equal(html.match(/<link[^>]+rel="canonical"[^>]*href="([^"]+)"/)?.[1], canonical + path, path)
  assert.ok(!/<meta[^>]+name="robots"[^>]*content="[^"]*noindex/i.test(html), path)
}
async function checkHost(url, host) {
  const status = await new Promise((resolve, reject) => {
    const req = request(url, { headers: { host } }, (res) => {
      res.resume()
      resolve([res.statusCode, res.headers.location])
    })
    req.on('error', reject)
    req.end()
  })
  assert.deepEqual(status, [308, canonical + '/projects?utm_medium=old'])
}
try {
  if (server) {
    const examples = cmsArticles.map((path) => ({
      slug: path.slice(6),
      title: path.slice(6),
      status: 'published',
      publishDate: '2025-01-01',
      content: '<p>Private test fixture.</p>',
    }))
    await writeFile(join(server.path, 'blogs.json'), JSON.stringify(examples))
  }
  const pages = (await Promise.all((await extract('/sitemap.xml')).map(extract))).flat()
  assert.equal(pages.length, new Set(pages).size, 'Repeated sitemap URL')
  for (const path of [...new Set([...canonicalPaths, '/transparency'])]) {
    try {
      assert.ok(pages.includes(path), 'Sitemap omission ' + path)
      await verifyPage(path)
      if (path.startsWith('/blog/')) {
        for (const key of ['slug', 'id'])
          await expectRedirect(
            '/blog/view?' + key + '=' + path.slice(6) + '&utm_source=archive',
            path + '?utm_source=archive',
          )
      }
    } catch (e) {
      problems.push(path + ' ' + e.message)
    }
  }
  assert.deepEqual(problems, [])
  for (const alias of ['bhavya-gems-and-jewels-1783956193491', '1783956193491', 'case-bhavya']) {
    await expectRedirect(
      '/projects/' + alias + '?utm_source=old',
      '/projects/bhavya-gems-and-jewels-sitapura?utm_source=old',
    )
  }
  for (const path of canonicalPaths.filter((p) => p !== '/')) await expectRedirect(path + '/', path)
  await get('/blog/unknown-article-qa', 404)
  await get('/projects/unknown-project-qa', 404)
  await get('/tools?tool=cement')
  if (server) {
    // Historical public landing paths reported on the non-www property.
    const previous = [
      '/',
      '/about',
      '/blog',
      '/blog/construction-material-quality-checklist-homeowners',
      '/blog/house-construction-cost-in-jaipur-2027-guide',
      '/projects',
      '/projects/bhavya-gems-and-jewels-1783956193491',
      '/projects/mr-shripal-ji-jain---shyam-nagar-1783268767457',
      '/services',
      '/services/commercial-construction-jaipur',
      '/services/foundation-excavation-jaipur',
      '/services/industrial-construction-jaipur',
      '/services/rcc-structural-construction-jaipur',
      '/tools?tool=cement',
    ]
    for (const path of previous) {
      const redirected = await new Promise((resolve, reject) => {
        const req = request(origin + path, { headers: { host: 'omjiconstruction.in' } }, (res) => {
          res.resume()
          resolve([res.statusCode, res.headers.location])
        })
        req.on('error', reject)
        req.end()
      })
      assert.deepEqual(redirected, [308, canonical + path])
      if (path === '/projects/bhavya-gems-and-jewels-1783956193491') {
        await expectRedirect(path, '/projects/bhavya-gems-and-jewels-sitapura')
        await get('/projects/bhavya-gems-and-jewels-sitapura')
      } else await get(path)
    }
    console.log('Historical non-www landing URLs passed', previous.length)
    for (const host of ['omjiconstruction.com', 'www.omjiconstruction.com', 'omjiconstruction.in'])
      await checkHost(origin + '/projects?utm_medium=old', host)
  }
  console.log('URL coverage passed', {
    origin,
    storedPages: canonicalPaths.length,
    totalIndexedRoutes: pages.length,
    legacyBlogLinks: 2 * canonicalPaths.filter((p) => p.startsWith('/blog/')).length,
    cms: server ? 'temporary slug fixtures' : 'server data',
  })
} finally {
  server?.close()
}
