import { chromium } from '@playwright/test'
import { local } from './local.mjs'
import { writeFile, readFile } from 'node:fs/promises'
import { join } from 'node:path'
import assert from 'node:assert/strict'
const host = await local()
const browser = await chromium.launch({
  channel: process.env.CHROME_CHANNEL || 'chrome',
  args: ['--enable-unsafe-swiftshader'],
})
try {
  const page = await browser.newPage({ baseURL: host.url, viewport: { width: 1440, height: 960 } })
  await page.route('https://**', (r) => r.abort())
  const failures = []
  page.on('pageerror', (e) => failures.push(e.message))
  let rendererRequested = false
  page.on('request', (request) => {
    if (request.url().includes('three.module')) rendererRequested = true
  })
  await page.goto('/')
  await page.evaluate(() => document.fonts.ready)
  assert.equal(rendererRequested, false)
  const journey = page.locator('#interactive-3d')
  await journey.evaluate((el) => el.scrollIntoView({ behavior: 'instant' }))
  await page.locator('.viewer canvas').waitFor({ timeout: 20000 })
  const dimensions = await journey.evaluate((el) => [
    el.getBoundingClientRect().top + scrollY,
    el.offsetHeight - innerHeight,
  ])
  const stages = []
  for (let i = 0; i <= 8; i++) {
    await page.evaluate(
      (y) => window.scrollTo({ top: y, behavior: 'instant' }),
      dimensions[0] - 110 + (i * dimensions[1]) / 8,
    )
    await page.waitForTimeout(210)
    stages.push(+(await page.locator('.timeline input').inputValue()))
  }
  console.log('Scroll sequence', stages)
  assert.deepEqual([...new Set(stages)], [1, 2, 3, 4, 5, 6, 7, 8])
  await page.locator('[data-cmd=night]').click()
  await page.locator('[data-cmd=explode]').click()
  await page.waitForTimeout(250)
  await page.locator('.viewer').screenshot({ path: 'docs/screenshots/heritage/exploded.jpg', quality: 88 })
  await page.locator('#mode').selectOption('wire')
  await page.waitForTimeout(240)
  await page.locator('.viewer').screenshot({ path: 'docs/screenshots/heritage/blueprint.jpg', quality: 88 })
  await page.locator('[data-cmd=reset]').click()
  const target = await page.locator('.viewer canvas').boundingBox()
  await page.mouse.move(target.x + 100, target.y + 120)
  await page.mouse.down()
  await page.mouse.move(target.x + 350, target.y + 90, { steps: 8 })
  await page.mouse.up()
  assert.deepEqual(failures, [])
  await page.close()
  const phone = await browser.newPage({
    baseURL: host.url,
    viewport: { width: 390, height: 850 },
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 2,
    reducedMotion: 'reduce',
  })
  await phone.route('https://**', (r) => r.abort())
  phone.on('pageerror', (e) => failures.push(e.message))
  await phone.goto('/')
  await phone.evaluate(() => document.fonts.ready)
  for (const width of [320, 375, 390, 412, 430, 768]) {
    await phone.setViewportSize({ width, height: 850 })
    await phone.locator('#hero .ghost').tap()
    await phone.waitForFunction(
      () => document.querySelector('#site-register').getBoundingClientRect().top < innerHeight * 0.8,
    )
    await phone.locator('#consultation').evaluate((el) => el.scrollIntoView({ behavior: 'instant' }))
    await phone.waitForFunction(
      () => document.querySelector('#consultation').getBoundingClientRect().top < innerHeight * 0.75,
      undefined,
      { timeout: 5000 },
    )
    const send = phone.locator('#enquiry button[type=submit]')
    await send.evaluate((el) => el.scrollIntoView({ behavior: 'instant', block: 'center' }))
    await phone.waitForTimeout(180)
    const layout = await send.evaluate((el) => {
      const button = el.getBoundingClientRect()
      return {
        gap: document.querySelector('footer').getBoundingClientRect().top - button.bottom,
        visible: el.contains(
          document.elementFromPoint(button.x + button.width / 2, button.y + button.height / 2),
        ),
        overflow: document.documentElement.scrollWidth - innerWidth,
      }
    })
    assert.ok(
      layout.gap >= 24 && layout.visible && layout.overflow <= 1,
      width + 'px enquiry layout ' + JSON.stringify(layout),
    )
    await phone.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }))
  }
  await phone.setViewportSize({ width: 320, height: 750 })
  await phone.locator('#trust .experience').tap()
  await phone.locator('.viewer canvas').waitFor({ timeout: 20000 })
  await phone.locator('.viewer').evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
  await phone.locator('[data-cmd=explode]').tap()
  await phone.locator('[data-cmd=night]').tap()
  await phone.waitForTimeout(350)
  await phone.screenshot({ path: 'docs/screenshots/heritage/viewer-mobile.jpg', quality: 85 })
  assert.ok(
    await phone
      .locator('.viewer')
      .evaluate(
        (el) => el.scrollWidth <= el.clientWidth + 1 && el.getBoundingClientRect().right <= innerWidth,
      ),
  )
  assert.deepEqual(failures, [])
  console.log('Mobile enquiry, footer clearance and touch viewer tested')
  await phone.close()
  const offline = await browser.newPage({
    baseURL: host.url,
    javaScriptEnabled: false,
    viewport: { width: 375, height: 812 },
  })
  await offline.route('https://**', (r) => r.abort())
  await offline.goto('/')
  assert.equal(await offline.locator('h1').count(), 1)
  assert.equal(await offline.locator('.stages summary').count(), 8)
  assert.equal(await offline.locator('.toolbar').isVisible(), false)
  await offline.locator('.nav-small summary').click()
  await offline.locator('.nav-small a[href="/projects"]').click()
  assert.equal(await offline.locator('.work').count(), 16)
  console.log('No-script navigation and content verified')
  const row = {
    id: 1783956193491,
    title: 'Bhavya Gems and Jewels',
    description: 'Local QA description',
    images: ['/uploads/proj_1783956217930_811_0.png'],
    category: 'commercial',
  }
  const db = join(host.path, 'projects.json')
  await writeFile(db, JSON.stringify([row]))
  await offline.goto('/projects/bhavya-gems-and-jewels-sitapura')
  assert.ok((await offline.locator('main').innerText()).includes(row.description))
  assert.equal(await offline.locator('.detail .photo').count(), 1)
  assert.equal(await readFile(db, 'utf8'), JSON.stringify([row]))
  console.log('CMS priority and unchanged stored record verified')
  const article = {
    slug: 'qa-scheduling',
    title: 'QA scheduling check',
    excerpt: 'Test content',
    content: '<h2>Published details</h2><p>Example paragraph</p>',
    publishDate: '2025-01-01',
    status: 'scheduled',
  }
  const future = { ...article, slug: 'future-entry', publishDate: '2099-01-01' }
  await writeFile(join(host.path, 'blogs.json'), JSON.stringify([article, future]))
  await offline.goto('/blog')
  assert.ok(await offline.locator('a[href="/blog/qa-scheduling"]').count())
  assert.equal(await offline.locator('a[href="/blog/future-entry"]').count(), 0)
  await offline.goto('/blog/qa-scheduling')
  assert.ok((await offline.locator('article').innerText()).includes('Example paragraph'))
  assert.equal((await offline.goto('/blog/future-entry')).status(), 404)
  console.log('Published and future CMS articles verified')
} finally {
  await browser.close()
  host.close()
}
