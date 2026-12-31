# OMJI renovation

## Jaipur search and planning guides · 31 December 2026

- Added 36 guides, working checklists, topic search, four service pages and links between services and articles. The [keyword plan](JAIPUR_SEARCH.md) records the local demand estimates and the [photo register](IMAGE_ASSETS.md) describes the seven Google Business Profile photographs.
- Kept the factory, house and commercial URLs. The URL regression test now includes all 14 reported landing pages from the connected non-www Search Console property. Run `npm run test:guides` after building to check article links and checklist behaviour.

## Royal Jaipur redesign · 31 December 2026

- Added Cormorant Garamond, Cinzel and Inter, responsive haveli artwork, carved arch silhouettes, Mandana borders, jaali textures, an updated wordmark, ivory and charcoal surfaces and maroon controls. Shared styles apply to all public routes, including the tools and verification pages.
- Added the Site Register near the top of the homepage and a dedicated /transparency page with the Bhavya Gems and Jewels photo showcase, seven register sections, private link handoff for clients and architects, and an access request. The dashboard app itself remains separate. Added a shortcut to that service in the staff sidebar.
- Updated portfolio metadata, project links, service cards and About page highlights. Existing service addresses remain unchanged. Turnkey construction and project management have direct section links on /services.
- Added legacy blog query redirects, original portfolio slug retention, both historical .com hostnames, sitemap coverage and [URL regression tests](URL_AUDIT.md). Admin article links now use the configured canonical origin.
- See the [heritage verification report](HERITAGE_REVIEW.md) and [artwork notes](IMAGE_ASSETS.md).

## Earlier engineering renovation

Working branch `renovation/jaipur-architecture`, 30 December 2026. Local change set. The existing Astro and Node application, upload paths, stored records and admin workflows remain in place. Production deployment is pending approval.

## Website and customer journeys

- Rebuilt the public design system in `src/styles/site.css`, `src/layouts/BaseLayout.astro` and `src/components/`. Added a geometric brand mark, self-hosted typography, responsive villa artwork, site photography, a mobile menu and persistent contact actions. See [image sources and final prompt](IMAGE_ASSETS.md).
- Reworked `src/pages/index.astro` around Jaipur construction, proof of work, the build sequence, service selection, Site Register sample records, an estimate, quality checks, Google feedback, areas, guides, frequently asked questions and consultation. All demo records are illustrative. No public CCTV stream, fictitious quotes or review scores.
- Updated `about.astro`, `services.astro`, `services/[slug].astro`, `contact.astro`, `verify/index.astro`, the blog and project templates, Instagram display and enquiry components. The contact form carries the project or estimated budget into a visit or quotation request.
- Added `src/scripts/building.ts` and `viewer.ts`, coordinated by `Architecture3DShowcase.astro`. The residential, commercial and industrial models use generated geometry. Eight construction stages support scrolling, manual playback, floor isolation, orbit, zoom, separation, X-ray, wireframe, day/night, reset, fullscreen and a static fallback.
- Kept all eight tools under `/tools`. `src/lib/estimate.js`, `rates.ts`, `src/scripts/calculators.js` and `pdf.js` handle plot conversion, per-floor costs, editable rates and allocations, chart, quotation, PDF and WhatsApp actions. Published package examples give starting points only. Confirm the proposed rates, allocations and scope before any OMJI quotation.

## New public destinations

| Route | Purpose |
| --- | --- |
| `/areas/sitapura` | Industrial site planning with local project evidence and visit request |
| `/blog/payment-milestones-construction-jaipur` | Progress evidence, variations and payment reconciliation |
| `/blog/rcc-frame-vs-load-bearing-masonry` | Questions for comparing structural approaches with an engineer |
| `/404` | Custom missing-page response returned for unknown URLs, excluded from search |

Updated four existing guides in `src/content/blog/` covering 2027 costs with 100, 150 and 200 Gaj examples, JDA planning, commercial budgets and industrial construction. Retained the blog CMS and its scheduled posts.

## Search, project records and privacy

- `src/lib/projects-store.ts` and `portfolio.json` reconcile the published portfolio, keep the two Shyam Nagar identities separate and merge the Bhavya duplicate at the canonical URL. See [redirects](REDIRECT_MAPPING.md). Local sample photography uses optimized copies of published site photos in `public/images/portfolio/`. Keep the original uploads and CMS volume when releasing.
- `src/lib/site-config.ts`, `blog-store.ts`, `instagram-store.ts`, `src/pages/robots.txt.ts`, the three sitemap handlers and shared layout control business details, crawl directives, canonical links, social previews, dates and structured data. The dynamic robots response replaces `public/robots.txt`.
- `src/middleware.ts`, `src/pages/api/login.js`, `api/contacts.js`, `api/analytics.js`, `admin/` and `report/site-summary.astro` add server session checks, protect private responses, validate enquiries and retain existing event storage. Configure server credentials before launch. New analytics settings are optional. See the [deployment guide](DEPLOYMENT_GUIDE.md).
- Updated `astro.config.mjs`, `package.json`, lockfile, type declarations, favicon, lint configuration and ignore rules. Added calculation, browser, CMS, accessibility, no-script and Lighthouse checks in `tests/`. See [test results](PERFORMANCE_REPORT.md) and [browser checks](browser-results.json).

## Handover documents

[Website audit](WEBSITE_AUDIT.md) · [Search audit](SEO_AUDIT.md) · [Keyword map](KEYWORD_MAPPING.md) · [Local strategy](LOCAL_SEO_STRATEGY.md) · [Google Business Profile checklist](GOOGLE_BUSINESS_PROFILE_CHECKLIST.md) · [90-day plan](90_DAY_SEO_ROADMAP.md)