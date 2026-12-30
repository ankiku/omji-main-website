# OMJI website audit

Review date 30 December 2026. Base branch `main`. Working branch `renovation/jaipur-architecture`. No production write or deployment.

## Sequence of work

1. Read the application, public routes and storage adapters, compare the live portfolio and capture mobile and desktop baselines.
2. Protect contact records, preserve uploads and certificate verification, consolidate confirmed duplicates and implement the public design.
3. Build the inspection viewer, calculator exports, customer workflow and location content.
4. Check production output, links, metadata, keyboard operation, responsive layouts and lab performance. Keep account actions and launch separate.

## Architecture and findings

| Surface | Initial finding | Treatment |
| --- | --- | --- |
| Astro 7 and Node standalone | Server-rendered pages, Astro content collections and dynamic API routes. Legacy `server.mjs` is separate from the package start command. | Keep the stack. Use the standalone entry. Use Astro’s supported unified processor because the native Markdown library failed to load on this Windows host during a content rebuild. |
| Home, navigation and footer | A slogan occupied the H1. The before screenshot shows a dark illustrated background. The old design requested four remote font families, used animated effects and repeated CTAs. | Local fonts, responsive concept artwork, phone and WhatsApp actions, project evidence, collapsible consultation and native mobile menu. Original uploaded graphics remain intact. |
| About and six service details | Repeated decorative icons, broad image imports, several generic statements. | Shared styles, smaller images, scope links and separate service intents. Confirm all material and engineering commitments against contracts. |
| Three.js | Separate experiences with continuous drawing. The calculator’s unbundled import could not reliably resolve Three.js. | Deferred local modules, procedural instancing, keyboard and touch controls, eight stages, demand rendering for the main viewer and a static fallback. No GLB asset was present. |
| Projects | Local project and blog arrays empty. [Public portfolio](https://www.omjiconstruction.in/projects) exposed 15 published entries, generic repeated copy and two further case studies. | Two Bhavya routes consolidated. Project images and 15 descriptions are mapped by original IDs and filenames. Preview snapshot has 29 published views across 15 records. The full CMS gallery stays authoritative. |
| Tools | Eight calculators existed. Estimate assumed a fixed split and manual rate, guide had no numeric ranges. | Retain calculators, add a configurable split, specific floor amounts, date, PDF and enquiry handoff. Inputs and outputs are illustrative, particularly dry ratios, labour allowances and commercial uplift. |
| Contact and verification | Long contact form and separate certificate layout. Client-side dashboard sign-in and public enquiry reads did not provide server-side privacy. | Server session required for dashboard, report and private API operations. Public certificate lookup by ID, contact POST and analytics POST remain. No customer data used in tests. |
| Blog and Instagram | Markdown and file CMS merged at runtime. Generic sample social entries could appear as actual posts. | Preserve scheduled CMS content and authorised Instagram integration. Show social gallery only with supplied media. Add practical cost scenarios, approvals and engineering sources. |

## Data and integration inventory

`src/lib/data-store.js` selects environment directories, the existing Hostinger persistent root, or the repository defaults. Contacts, projects, materials, finances, certificates, settings, analytics, Instagram and blog handlers use JSON files. Project and blog uploads use the existing upload folder and SSR route. No schema migration. Google indexing and settings remain admin functions. No outbound enquiry notification provider was present in the contacts handler. Confirm any separate hosting automation before launch.

The protected finance summary, admin CRUD tools, uploads, AI writing, certificate issuance, QR and report workflows remain in place. Local checks cover access and representative records. No live account, customer camera, production write, indexing submission or authenticated third-party API was used. Review any key used by the existing browser-based admin writing integration before launch.

## Competitive review

[Anuda](https://anudaconstruction.com/) publishes labour, structure and turnkey packages. [Single Stop](https://singlestop.co.in/pricing/) lists package specifications and an estimate tool. [Aayush Build Home](https://aayushbuildhome.com/residential-construction-jaipur/) explains residential scope and site assessments. These are local comparators, not a claim about search positions. OMJI can make price comparisons more useful by connecting floor estimates to signed scope, stage records and photographed work. Avoid copying warranties, counts, prices or timelines as OMJI commitments.

## Evidence and limits

[Desktop before](screenshots/before-1440.jpg) · [Desktop after](screenshots/after-1440.jpg) · [Mobile before](screenshots/before-375.jpg) · [Mobile after](screenshots/after-375.jpg) · [Viewer](screenshots/viewer.jpg). Baselines used the existing local build and blocked remote network assets. See [asset provenance](IMAGE_ASSETS.md). The site links to Google feedback. No verified testimonial text, review licence or client video was supplied.