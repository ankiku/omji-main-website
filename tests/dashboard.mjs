import assert from 'node:assert/strict'
import { chromium } from '@playwright/test'
import { local } from './local.mjs'
const host = await local()
const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL || 'chrome' })
try {
  const page = await browser.newPage({
    baseURL: host.url,
    viewport: { width: 390, height: 844 },
    reducedMotion: 'reduce',
  })
  const errors = []
  const traffic = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('request', (r) => traffic.push(r.url() + ' ' + (r.postData() || '')))
  await page.route('https://**', (r) => r.abort())
  await page.goto('/')
  await page.locator('#hero .ghost').click()
  assert.equal(new URL(page.url()).hash, '#site-register')
  await page.locator('#site-register .action').click()
  await page.waitForURL('**/transparency')
  const pane = page.locator('.register')
  assert.equal(await pane.locator('[data-log]').count(), 7)
  for (let i = 0; i < 7; i++) {
    await pane.locator('[data-log]').nth(i).click()
    assert.equal(await pane.locator('[data-record]:visible').count(), 1)
    assert.equal(await pane.locator('[data-record]').nth(i).isVisible(), true)
    if (i === 3) {
      for (let j = 0; j < 6; j++) {
        await pane.locator('[data-thumb]').nth(j).click()
        const photo = pane.locator('[data-record]:visible figure img')
        await photo.evaluate((i) => i.decode())
        assert.ok((await photo.getAttribute('src')).endsWith('bhavya-' + j + '-sm.webp'))
      }
    }
  }
  const field = page.locator('#site-address')
  await field.fill('https://example.com/p/not-an-omji-link')
  await page.locator('#open-register button').click()
  assert.equal(await field.getAttribute('aria-invalid'), 'true')
  const example = 'https://site.omjiconstruction.in/p/local-qa-9999'
  await page.route(example, (r) =>
    r.fulfill({ contentType: 'text/html', body: '<title>Simulated project</title>' }),
  )
  await field.fill(example)
  await page.locator('#open-register button').click()
  await page.waitForURL(example)
  assert.equal(await page.title(), 'Simulated project')
  assert.equal(traffic.filter((s) => s.includes('local-qa-9999')).length, 1)
  assert.deepEqual(errors, [])
  console.log(
    'Dashboard sections, site photos, link validation and private handoff passed. No live client project opened.',
  )
} finally {
  await browser.close()
  host.close()
}
