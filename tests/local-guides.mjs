import { chromium } from '@playwright/test'
import { readFile, readdir, mkdir } from 'node:fs/promises'
import { local } from './local.mjs'
import assert from 'node:assert/strict'

const server = process.env.OMJI_CHECK_URL ? null : await local()
const origin = server?.url || new URL(process.env.OMJI_CHECK_URL).origin
const canonical = new URL(process.env.PUBLIC_SITE_URL || 'https://www.omjiconstruction.in').origin
const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL || 'chrome' })
const context = await browser.newContext({
  baseURL: origin,
  viewport: { width: 375, height: 812 },
  reducedMotion: 'reduce',
})
try {
  const page = await context.newPage()
  const failures = []
  page.on('pageerror', (e) => failures.push(e.message))
  await page.route('https://**', (r) => r.abort())
  await mkdir('.qa/guides', { recursive: true })
  const get = async (path) => {
    const r = await fetch(origin + path, { redirect: 'manual' })
    assert.equal(r.status, 200, path)
    return r.text()
  }
  const index = await get('/blog')
  const serviceIndex = await get('/services')
  const blogXML = await get('/sitemap-blog.xml')
  const siteXML = await get('/sitemap-static.xml')
  const count = (xml) => [...xml.matchAll(/<loc>/g)].length
  const services = new Map()
  const files = await readdir('src/content/blog')
  const articlePaths = []
  const titles = new Set()
  const images = new Set()
  const links = new Set()
  for (const file of files.filter((file) => file.endsWith('.md'))) {
    const md = await readFile('src/content/blog/' + file, 'utf8')
    const slug = md.match(/^service: "([^"]+)"/m)?.[1]
    if (!slug) continue
    const path = '/blog/' + file.slice(0, -3)
    const service = '/services/' + slug
    articlePaths.push(path)
    if (!services.has(service)) services.set(service, await get(service))
    assert.ok(services.get(service).includes('href="' + path + '"'), 'missing from service ' + path)
    assert.ok(index.includes('href="' + path + '"'), path)
    assert.ok(blogXML.includes('<loc>' + canonical + path + '</loc>'), path)
    const html = await get(path)
    assert.ok(html.includes('rel="canonical" href="' + canonical + path + '"'), path)
    assert.ok(html.includes('data-planner="yes"'), path)
    assert.ok(html.includes('href="' + service + '"'), path)
    const title = html.match(/<title>(.*?)<\/title>/)?.[1]
    assert.ok(title && !titles.has(title), path)
    titles.add(title)
    const cover = md.match(/^image: "([^"]+)"/m)[1]
    images.add(cover)
    assert.ok(html.includes('src="' + cover + '"'), path)
    for (const [, dest] of md.matchAll(/\]\((\/[^)]+)\)/g)) links.add(dest)
  }
  assert.ok(articlePaths.length >= 36)
  for (const service of services.keys()) {
    assert.ok(siteXML.includes('<loc>' + canonical + service + '</loc>'), service)
    assert.ok(serviceIndex.includes('href="' + service + '"'), service)
  }
  for (const path of links) await get(path.split('#')[0])
  for (const image of images) assert.equal((await fetch(origin + image)).status, 200, image)
  const snap = async (name) => {
    await page.evaluate(() => document.fonts.ready)
    await page.screenshot({ path: '.qa/guides/' + name + '.jpg', quality: 85 })
  }
  await page.goto('/blog')
  const search = page.locator('#blogSearchInput')
  for (const q of ['PEB', '30x40', '30 × 40', 'gaj', 'turnkey', 'VKI', 'warehouse']) {
    await search.fill(q)
    assert.ok((await page.locator('#blogGrid a:visible').count()) > 0, q)
  }
  const topic = page.locator('#blogTopic')
  await search.fill('')
  await topic.selectOption('Villas & Bungalows')
  assert.equal(await page.locator('#blogGrid a:visible').count(),await page.locator('#blogGrid [data-blogcat="Villas & Bungalows"]').count())
  await topic.selectOption('All')
  await search.fill('peb')
  await page.locator('#blogSearchInput').scrollIntoViewIfNeeded()
  await page.evaluate(()=>window.scrollTo({top:350,behavior:'instant'}))
  await snap('index')
  await page.goto('/blog/100-200-gaj-in-square-feet-jaipur')
  await page.locator('.article-table').scrollIntoViewIfNeeded()
  await snap('article')
  const checks = page.locator('.guide-list input')
  assert.equal(await checks.count(), 4)
  await checks.first().check()
  assert.equal(await page.locator('.guide-list output').innerText(), '1 of 4 checked')
  await snap('checklist')
  await page.locator('.guide-list button').click()
  assert.equal(await page.locator('.guide-list input:checked').count(), 0)
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/services/luxury-villa-bungalow-construction-jaipur')
  await page.locator('.phase-visual-img').scrollIntoViewIfNeeded()
  await snap('villa')
  await page.locator('.reading').scrollIntoViewIfNeeded()
  await snap('reading')
  assert.deepEqual(failures, [])
  console.log({
    articles: articlePaths.length,
    services: services.size,
    articleLinks: links.size,
    covers: images.size,
    blogURLs: count(blogXML),
    siteURLs: count(siteXML),
  })
} finally {
  await browser.close()
  server?.close()
}
