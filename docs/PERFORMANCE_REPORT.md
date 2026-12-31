# Performance and verification

## Royal Jaipur redesign, 31 December 2026

The current build uses Astro 7.5.5 and the Node adapter 11.2.3. The [review](HERITAGE_REVIEW.md) covers the homepage, dashboard, route checks and screenshots. The figures below are medians of three cold runs per profile with Lighthouse 13.9.1 on Windows and headless Chrome 159. All six runs scored 100 for accessibility, best practices and SEO.

| Profile | Performance runs | Median score | Median LCP | Median layout shift | Median blocking time | Transfer |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Mobile | 85, 77, 92 | 85 | 1.90 s | 0 | 540 ms | 268 KiB |
| Desktop | 100, 100, 100 | 100 | 0.55 s | 0 | 30 ms | 419 KiB |

Desktop exceeded the target of 95. The mobile median missed 90. Layout work and variable document response times remain the main risks on mobile. The hero uses responsive AVIF and WebP artwork, the register loads a smaller preview and the 3D viewer loads on demand. Field INP and production performance still need checking. See the [six measurements](heritage-lighthouse-runs.json), [latest mobile sample](heritage-lighthouse-mobile.json) and [latest desktop sample](heritage-lighthouse-desktop.json).

## Previous design, 30 December 2026

The six Lighthouse samples below were taken on the renovation build with Astro 7.0.4 and @astrojs/node 11.0.2. The subsequent GitHub integration updated the locked versions to Astro 7.5.5 and @astrojs/node 11.2.3. Repeat the measurements on staging with the release dependencies and the production proxy.

Measured on 30 December 2026 with Lighthouse 13.9.1 and headless Chrome 159 on Windows. The mobile preset uses simulated throttling. Desktop uses the standard desktop configuration. Three independent cold Chrome launches per profile against the production build. All metrics and category scores in the summary are medians. The production website has not been changed.

| Profile | Performance | Accessibility | Best practices | SEO | LCP | CLS | Total blocking time | Transfer |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Mobile | 89 | 100 | 100 | 100 | 0.86 s | 0.0000 | 450 ms | 143 KiB |
| Desktop | 100 | 100 | 100 | 100 | 0.26 s | 0.0056 | 39 ms | 468 KiB |

| Test | Performance | LCP | CLS | Total blocking time | Transfer |
| --- | ---: | ---: | ---: | ---: | ---: |
| Mobile 1 | 78 | 0.86 s | 0.0000 | 1021 ms | 143 KiB |
| Mobile 2 | 89 | 0.84 s | 0.0000 | 450 ms | 143 KiB |
| Mobile 3 | 90 | 1.22 s | 0.0000 | 415 ms | 143 KiB |
| Desktop 1 | 100 | 0.31 s | 0.0000 | 10 ms | 468 KiB |
| Desktop 2 | 99 | 0.26 s | 0.0094 | 94 ms | 468 KiB |
| Desktop 3 | 100 | 0.25 s | 0.0056 | 39 ms | 468 KiB |

Mobile performance fell short of the 90 target on the median run. Desktop performance met the 95 target. Both profiles met the requested median LCP and CLS thresholds. [All six runs](lighthouse-runs.json) contain category scores, timing details, browser version and diagnostics. [Last mobile sample](lighthouse-mobile.json) · [Last desktop sample](lighthouse-desktop.json)

## How to reproduce

From the repository root run `npm ci`, `npm run build`, `npm run check`, `npm run lint`, `npm test`, `npm run test:browser` and then `npm run test:performance`. The standalone server uses temporary test data and a private loopback address. Chrome must be installed, with `CHROME_PATH` set for Lighthouse if required. Browser tests assume the configured www canonical site. Performance tests write the latest summaries under `docs` and local full reports under `.qa`. Run performance checks separately from the build and other automated tests.

## What changed

- The homepage starts with a responsive AVIF or WebP image, local Manrope and regular and italic Newsreader faces. Replacing the variable display faces reduced the two font resources from 129,232 to 46,820 bytes. The initial HTML includes the stylesheets, and public HTML and XML support gzip.
- The mobile layout reserves different heights for sections while the browser defers their layout. This fixed a reported touch-target collision between the consultation form and the footer. Mobile cards use AVIF thumbnails. Portfolio dialogs still open full images.
- Homepage and index requests skip formatting full article bodies. An article request formats the selected body and reads related metadata in one pass. When authorised, Instagram refreshes off the request path. Managed posts are available while the first request is in flight.
- The Three.js module is about 755 KB minified before transfer compression and still triggers the Vite 500 KB chunk warning. The homepage imports it near the viewer. The demand-rendered scene pauses off screen, uses instancing, reduces pixel density and switches off shadows for small or lower-core devices. No model download is required. PDF code is a separate import triggered by the download action.
- Earlier iterations exposed unstable initial layouts, a delayed first paint and variable CPU costs. A three-run set before the last rendering changes scored 79, 81 and 89 on mobile. Layout, text and image work remain relevant on slower devices. Recheck with actual content, consented third-party scripts and production caching enabled.

## Functional checks

- Production build, lint, Astro type checking and three estimator unit tests. See `tests/estimate.test.mjs`, `tests/browser.mjs` and `tests/journey.mjs`.
- Traversed both sitemap branches and visited 52 indexable URLs plus certificate verification. Checked response status, canonical, title, unique description, H1, image alt attributes, JSON-LD parsing and declared types. Checked 53 distinct internal paths and 45 local image sources. Live service-account operations, external tracking and external links were not exercised.
- Checked horizontal overflow at 320, 375, 390, 430, 768, 1024, 1366, 1440 and 1920 pixels. That covers 477 page and width combinations. A separate touch-emulated test checks the enquiry button and footer clearance at 320, 375, 390, 412, 430 and 768 pixels. Automated axe checks cover eight representative pages. No automated test constitutes WCAG certification.
- Checked all eight tool defaults, Gaj and square metre conversions, metric concrete volume, steel in feet, AAC block sizes, finish and commercial adjustments, material split, reset, invalid values, PDF signature and WhatsApp and quotation handoff. Estimates assume equal floor areas. Engineering assumptions still require project-level verification.
- Exercised a local test enquiry, validation, spam handling, session access and logout, certificate lookup, project filtering and keyboard gallery controls, the duplicate redirect, custom errors, published and scheduled CMS articles, and CMS project priority without a change to its stored record.
- Checked all eight scroll stages, keyboard orbit, pointer drag, floor selection, building types, exploded mode, night mode, X-ray, blueprint, playback, reset, fullscreen, touch controls, reduced motion, WebGL-disabled fallback and JavaScript-disabled navigation. Chrome used software WebGL for automated checks.

## Scope and follow-up

These are homepage lab results on the local Node build. Physical smartphones, production TTFB, assistive technology and field Core Web Vitals were not measured. INP needs actual interactions from field data. Total blocking time is a separate diagnostic. Use staging and real mobile devices to check interaction latency, large live albums and the final proxy configuration. After release, check Search Console and real-user measurements at the 75th percentile.

[Mobile before](screenshots/before-375.jpg) · [Mobile after](screenshots/after-375.jpg) · [Desktop before](screenshots/before-1440.jpg) · [Desktop after](screenshots/after-1440.jpg) · [3D viewer](screenshots/viewer.jpg) · [Mobile viewer](screenshots/viewer-mobile.jpg) · [Exploded night view](screenshots/exploded.jpg) · [Blueprint](screenshots/blueprint.jpg)
