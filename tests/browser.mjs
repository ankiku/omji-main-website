import { chromium } from '@playwright/test'
import { AxeBuilder } from '@axe-core/playwright'
import { local } from './local.mjs'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { join } from 'node:path'
const host = await local()
const browser = await chromium.launch({
  channel: process.env.CHROME_CHANNEL || 'chrome',
  args: ['--enable-unsafe-swiftshader'],
})
const context = await browser.newContext({
  baseURL: host.url,
  reducedMotion: 'reduce',
  viewport: { width: 1440, height: 900 },
})
const logs = [],
  errors = [],
  sizes = [320, 375, 390, 430, 768, 1024, 1366, 1440, 1920]
function check(value, message) {
  if (!value) {
    console.log('FAIL', message)
    errors.push(message)
  }
}
const page = await context.newPage()
page.setDefaultTimeout(16000)
page.on('pageerror', (e) => check(false, e.message))
page.on('console', (m) => {
  if (m.type() === 'error') logs.push(m.text().slice(0, 160))
})
await page.route('https://**', (r) => r.abort())
const loc = (sel) => page.locator(sel).first()
const go = async (path) => page.goto(path, { waitUntil: 'domcontentloaded' })
const listen = async (fn) => {
  try {
    await fn()
  } catch (e) {
    check(false, String(e).slice(0, 460))
  }
}
const shots = 'docs/screenshots/heritage'
await mkdir(shots, { recursive: true })
await mkdir('.qa', { recursive: true })
try {
  await listen(async () => {
    const { request } = context
    const api = '/api/contacts'
    assert.equal((await request.get(api)).status(), 401)
    assert.equal((await request.get('/api/certificates?certId=QA-0001')).status(), 200)
    assert.equal((await request.post(api, { data: { phone: '12' } })).status(), 400)
    assert.equal((await request.post(api, { data: { website_url: 'spam' } })).status(), 200)
    assert.equal(
      (await request.get('/projects/bhavya-gems-and-jewels-1783956193491', { maxRedirects: 0 })).status(),
      301,
    )
    for (const path of ['/missing', '/services/unknown', '/blog/unknown', '/projects/unknown'])
      check((await request.get(path)).status() === 404, '404 ' + path)
    await go('/contact?visit=1')
    await loc('[name=name]').fill('Local Test')
    await loc('[name=phone]').fill('0000000000')
    await loc('[name=area]').fill('Test')
    await loc('[name=service]').selectOption('Residential')
    await page.waitForTimeout(1150)
    await loc('#enquiry button').click()
    await page
      .getByText(/Thank you/)
      .first()
      .waitFor()
    const data = JSON.parse(await readFile(join(host.path, 'contacts.json'), 'utf8'))
    assert.equal(data.length, 1)
    assert.equal(data[0].enquiryType, 'Book Site Visit')
    const login = await request.post('/api/login', { data: { user: host.user, pass: host.pass } })
    assert.equal(login.status(), 200)
    assert.equal((await request.get(api)).status(), 200)
    assert.equal((await request.get('/admin/dashboard', { maxRedirects: 0 })).status(), 200)
    await request.post('/api/login', { data: { logout: true } })
    assert.equal((await request.get(api)).status(), 401)
    console.log('Enquiries, admin session, certificates, redirects and errors tested')
  })
  await listen(async () => {
    await go('/tools')
    const tests = [
      ['cost', '₹44,82,700'],
      ['concrete', '7.43 m³'],
      ['cement', '10 Bags'],
      ['steel', '549.3 kg'],
      ['brick', '3,667 Units'],
      ['paint', '40 Litres'],
      ['labour', '₹9.18 Lakh'],
      ['area', '2,250 sq ft'],
    ]
    for (const [tool, expected] of tests) {
      await loc('[data-tool-tab="' + tool + '"]').click()
      const value = await loc('#' + tool + 'Results .tool-res-hero').innerText()
      console.log(tool, value)
      check(value === expected, tool + ' ' + value + ' expected ' + expected)
    }
    await loc('[data-tool-tab=cost]').click()
    await loc('#costPlotUnit').selectOption('gaj')
    await loc('#costPlotSize').fill('150')
    assert.match(await loc('#costResults').innerText(), /1,350/)
    await loc('#costQuality').selectOption('premium')
    assert.equal(await loc('#costRate').inputValue(), '2390')
    await page.locator('#tool-cost .tool-res-actions').scrollIntoViewIfNeeded()

    const [download] = await Promise.all([
      page.waitForEvent('download', { timeout: 30000 }),
      page.getByText('Download PDF').click(),
    ])
    assert.equal((await readFile(await download.path())).subarray(0, 4).toString(), '%PDF')
    await loc('#costBuiltup').fill('-4')
    assert.equal(await page.locator('#costResults button').count(), 0)
    await loc('[data-reset=cost]').click()
    await loc('#costResults .tool-res-hero').waitFor()
    console.log('Calculator edits, download, invalid input and reset tested')
    const tab = async (name) => loc('[data-tool-tab="' + name + '"]').click()
    const result = async (name) => loc('#' + name + 'Results .tool-res-hero').innerText()
    await tab('concrete')
    await loc('#concUnit').selectOption('m')
    await loc('#concL').fill('5')
    await loc('#concW').fill('4')
    await loc('#concD').fill('150')
    assert.equal(await result('concrete'), '3.15 m³')
    await tab('steel')
    await loc('#steelUnit').selectOption('ft')
    assert.equal(await result('steel'), '167.4 kg')
    await tab('brick')
    for (const size of ['aac100', 'aac200']) {
      await loc('#brickSize').selectOption(size)
      assert.equal(await loc('#brickThick').inputValue(), size.slice(3))
      assert.equal(await result('brick'), '319 Units')
    }
    await tab('cost')
    await loc('#costBuiltup').fill('1000')
    await loc('#costCategory').selectOption('commercial')
    await loc('#costRate').fill('2000')
    await loc('#costShare').press('ArrowRight')
    assert.equal(await result('cost'), '₹43,20,000')
    assert.match(await loc('#costResults .budget-chart').innerText(), /73% materials \/ 27% labour/)
    const share = new URL(await loc('#costResults a[href*="wa.me"]').getAttribute('href'))
    assert.match(share.searchParams.get('text'), /43,20,000/)
    await page.getByText('Request detailed quotation').click()
    assert.match(await loc('#enquiry textarea').inputValue(), /43,20,000/)
    await go('/tools?area=1250&rate=1800')
    assert.equal(await result('cost'), '₹22,50,000')
    console.log('Unit conversions, AAC, quote form, shares and calculator handoff tested')
  })
  await listen(async () => {
    await go('/verify?certId=QA-0001')
    await loc('#valid-result.active').waitFor()
    await go('/projects')
    await loc('[data-filter=Commercial]').click()
    assert.equal(await page.locator('[data-category=Residential]:visible').count(), 0)
    await loc('.work:visible .photo').click()
    const old = await loc('dialog[open] img').getAttribute('src')
    await page.keyboard.press('ArrowRight')
    assert.notEqual(await loc('dialog[open] img').getAttribute('src'), old)
    await page.keyboard.press('Escape')
    await go('/')
    await page.evaluate(() => document.fonts.ready)
    for (const width of [1440, 375]) {
      await page.setViewportSize({ width, height: width === 1440 ? 900 : 812 })
      await page.screenshot({ path: shots + '/after-' + width + '.jpg', quality: 90 })
    }
    await loc('.nav-small summary').click()
    assert.ok(await loc('.nav-small nav').isVisible())
    await page.keyboard.press('Escape')
    await loc('[aria-label="Next image"]').click()
    assert.equal(await loc('#current').innerText(), '02')
    await loc('[data-log="1"]').click()
    assert.ok(
      await loc('[data-record]:visible')
        .innerText()
        .then((t) => t.includes('Delivery')),
    )
    console.log('Gallery, menu, hero and register tested')
  })
  await listen(async () => {
    await page.setViewportSize({ width: 1440, height: 940 })
    await page.locator('#interactive-3d').scrollIntoViewIfNeeded()
    await loc('.viewer canvas').waitFor({ timeout: 20000 })
    await page.waitForTimeout(750)
    await loc('.viewer').screenshot({ path: shots + '/viewer.jpg', quality: 88 })
    const click = (cmd) => loc('[data-cmd="' + cmd + '"]').click()
    for (const cmd of ['night', 'in', 'out', 'explode']) await click(cmd)
    await loc('#mode').selectOption('xray')
    await loc('#floor').selectOption('1')
    await loc('#mode').selectOption('wire')
    for (const type of ['factory', 'office', 'house']) await loc('#type').selectOption(type)
    await click('reset')
    await loc('.viewer canvas').press('ArrowLeft')
    await click('full')
    await page.waitForTimeout(200)
    await click('full')
    await click('play')
    await page.waitForTimeout(2100)
    await click('play')
    assert.ok(+(await loc('.timeline input').inputValue()) > 1)
    await loc('.timeline input').press('End')
    assert.equal(await loc('.timeline span').innerText(), '08 / 08')
    console.log('Viewer controls and playback tested')
  })
  const alt = await browser.newContext({ baseURL: host.url, reducedMotion: 'reduce' })
  await alt.addInitScript(() => Object.defineProperty(window, 'WebGL2RenderingContext', { value: undefined }))
  const crawl = await alt.newPage()
  await crawl.route('https://**', (r) => r.abort())
  crawl.on('pageerror', (e) => check(false, e.message))
  const paths = [],
    urls = new Set(),
    heads = new Set(),
    descs = new Set(),
    assets = new Set()
  const xml = async (path) => {
    const text = await (await alt.request.get(path)).text()
    return Array.from(text.matchAll(/<loc>([^<]+)<\/loc>/g), (m) => new URL(m[1]).pathname)
  }
  for (const sub of await xml('/sitemap.xml')) paths.push(...(await xml(sub)))
  check(paths.length > 40 && new Set(paths).size === paths.length, 'sitemap length ' + paths.length)
  const findings = {}
  for (const path of [...paths, '/verify']) {
    await listen(async () => {
      const response = await crawl.goto(path, { waitUntil: 'domcontentloaded' })
      check(response.status() === 200, path + ' status ' + response.status())
      await crawl.evaluate(() => document.fonts.ready)
      const data = await crawl.evaluate(() => ({
        title: document.title,
        h1: document.querySelectorAll('h1').length,
        desc: document.querySelector('meta[name=description]')?.content,
        canon: document.querySelector('link[rel=canonical]')?.href,
        schemas: [...document.querySelectorAll('script[type="application/ld+json"]')].map(
          (s) => JSON.parse(s.textContent)['@type'],
        ),
        links: [...document.querySelectorAll('a[href^="/"]')].map((a) => a.pathname),
        images: [...document.querySelectorAll('img[src^="/"]')].map((i) => i.getAttribute('src')),
        alt: document.querySelectorAll('img:not([alt])').length,
      }))
      data.links.forEach((s) => urls.add(s))
      data.images.forEach((s) => assets.add(s))
      check(
        data.h1 === 1 && data.alt === 0 && data.schemas.length >= 3 && data.schemas.every(Boolean),
        'headings/images/schema ' + path + ' ' + data.h1,
      )
      check(!heads.has(data.title) && !descs.has(data.desc) && data.desc, 'metadata ' + path)
      heads.add(data.title)
      descs.add(data.desc)
      check(data.canon === 'https://www.omjiconstruction.in' + path, 'canonical ' + path + ' ' + data.canon)
      for (const width of sizes) {
        await crawl.setViewportSize({ width, height: 860 })
        const overflow = await crawl.evaluate(() => document.documentElement.scrollWidth - innerWidth)
        if (overflow > 1) check(false, path + ' overflow at ' + width + ' by ' + overflow)
      }
      if (path === '/') {
        await crawl.locator('.viewer').scrollIntoViewIfNeeded()
        await crawl.waitForTimeout(500)
        check(
          (await crawl.locator('.still').isVisible()) && !(await crawl.locator('.toolbar').isVisible()),
          'fallback',
        )
      }
      if (
        [
          '/',
          '/contact',
          '/transparency',
          '/tools',
          '/projects',
          '/blog',
          '/about',
          '/services/house-construction-jaipur',
          '/verify',
        ].includes(path)
      ) {
        const violations = (
          await new AxeBuilder({ page: crawl })
            .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
            .analyze()
        ).violations
        if (violations.length)
          findings[path] = violations.map((v) => [v.id, v.nodes.slice(0, 3).map((n) => n.target)])
      }
    })
  }
  for (const path of [...urls].filter((s) => !paths.includes(s)))
    check((await alt.request.get(path)).status() === 200, 'link ' + path)
  for (const path of assets) check((await alt.request.get(path)).status() === 200, 'image ' + path)
  const summary = {
    pages: paths.length + 1,
    assets: assets.size,
    links: urls.size,
    sizes,
    errors,
    logs,
    findings,
  }
  console.log(JSON.stringify(summary, null, 2))
  await writeFile('.qa/result.json', JSON.stringify(summary, null, 2))
  if (errors.length || logs.length || Object.keys(findings).length) process.exitCode = 1
} finally {
  await browser.close()
  host.close()
}
