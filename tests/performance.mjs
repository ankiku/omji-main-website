import { local } from './local.mjs'
import lighthouse from 'lighthouse'
import desktop from 'lighthouse/core/config/desktop-config.js'
import { launch } from 'chrome-launcher'
import { writeFile, mkdir } from 'node:fs/promises'
const host = await local()
try {
  await mkdir('.qa', { recursive: true })
  for (const kind of ['mobile', 'desktop']) {
    const chrome = await launch({
      chromeFlags: [
        '--headless=new',
        '--disable-extensions',
        '--no-first-run',
        '--disable-background-networking',
      ],
    })
    try {
      const { lhr } = await lighthouse(
        host.url + '/',
        {
          onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo'],
          port: chrome.port,
          logLevel: 'error',
        },
        kind === 'desktop' ? desktop : undefined,
      )
      const report = {
        date: lhr.fetchTime,
        version: lhr.lighthouseVersion,
        agent: lhr.userAgent,
        scores: Object.fromEntries(
          Object.values(lhr.categories).map((c) => [c.id, Math.round(c.score * 100)]),
        ),
        metrics: Object.fromEntries(
          [
            'largest-contentful-paint',
            'first-contentful-paint',
            'total-blocking-time',
            'cumulative-layout-shift',
            'speed-index',
            'total-byte-weight',
          ].map((k) => [k, lhr.audits[k]?.numericValue]),
        ),
        issues: Object.values(lhr.audits)
          .filter((a) => a.score != null && a.score < 0.9)
          .map((a) => [a.id, a.displayValue]),
      }
      console.log(kind, JSON.stringify(report))
      await writeFile('.qa/' + kind + '.json', JSON.stringify(lhr))
      await writeFile('docs/heritage-lighthouse-' + kind + '.json', JSON.stringify(report, null, 2))
    } finally {
      await chrome.kill()
    }
  }
} finally {
  host.close()
}
