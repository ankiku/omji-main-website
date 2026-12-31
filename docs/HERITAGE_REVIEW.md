# Royal Jaipur redesign review

31 December 2026, Jaipur. The local working branch `renovation/royal-jaipur` starts from `4d013e0`. These results cover the built Node site on Windows with Node 24.19.0 and headless Chrome 159. Production, private project records, credentials and live integrations were left untouched.

## Visual review

[Desktop](screenshots/heritage/desktop.jpg) · [Phone](screenshots/heritage/phone.jpg) · [Tablet](screenshots/heritage/tablet.jpg) · [Homepage Site Register](screenshots/heritage/site-register.jpg) · [Dashboard](screenshots/heritage/register.jpg) · [Portfolio](screenshots/heritage/gallery.jpg) · [Services](screenshots/heritage/services.jpg) · [About](screenshots/heritage/about.jpg) · [Footer](screenshots/heritage/footer.jpg)

The haveli on the first slide is a labelled design concept made with built-in imagegen. [Artwork notes](IMAGE_ASSETS.md) document its source and formats. The gallery and register use published project photographs.

## Project access

The hero leads to the Site Register. The main navigation opens `/transparency`. The public example uses Bhavya Gems and Jewels photographs with illustrative explanations. Clients and architects can paste their own OMJI project URL. The browser validates the HTTPS origin and project path, then opens that address directly. The staff sidebar also links to the separate service. Private documents and any enabled CCTV feeds remain in that service.

The mobile test exercised all seven sections and six photo selections. It rejected an unrelated domain and opened an intercepted sample destination once, without sending the sample link to analytics or a website API. This verifies the handoff. It does not test the private app, individual project permissions or live camera availability.

## Page and link coverage

- All 61 paths from the public sitemaps kept their canonical URLs and returned HTTP 200 in the preview. The new dashboard brings the count to 62. The preview used the published project snapshot and local copies of the nine CMS articles. The release must retain the original CMS and upload directories.
- The URL test covered 62 legacy article links, 60 trailing slashes, three project aliases, host redirects and unknown pages. See the [URL audit](URL_AUDIT.md) for the historical .com TLS issue, available Google evidence and remaining checks.
- [Browser checks](heritage-browser.json) covered 54 routes including certificate verification, plus the nine CMS articles. Each was checked at nine widths from 320 to 1920 pixels, giving 567 layout checks. Automated axe scans covered nine representative pages. The checks used Chrome emulation. Physical phones and manual assistive technology testing were outside this run.
- The local tests exercised contact forms, staff sessions, certificate lookup, CMS publication, gallery filtering, mobile navigation, calculators, downloads and the interactive model. The construction sequence reached all eight stages. No real customer enquiry was submitted.

## Homepage performance

Lighthouse 13.9.1 against the local build with simulated profiles. Each value is the rounded median of three cold runs per profile. See [all six measurements](heritage-lighthouse-runs.json). These are lab results, with no field INP measurement.

| Profile | Performance | Accessibility | Best practices | SEO | Largest contentful paint | Total blocking time | Layout shift |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Mobile | 85 | 100 | 100 | 100 | 1.90 s | 540 ms | 0 |
| Desktop | 100 | 100 | 100 | 100 | 0.55 s | 30 ms | 0 |

The first pass measured 80 on mobile and 79 on desktop for performance. After changes to register image sizes, hero resource priorities and texture rendering, mobile performance measured 85, 77 and 92. The median remains below the target of 90. Desktop reached 100 on all three runs. Scores vary with machine load. Mobile blocking time and server response merit another check on staging. Vite also flags the deferred Three.js bundle at about 753 kB before transfer compression.

## Reproduction and release

The production build, three unit tests and lint passed. Astro reported zero errors, zero warnings and 15 hints.

Run `npm test`, `npm run lint`, `npm run check` and `npm run build`. Then run `npm run test:urls`, `npm run test:browser` and `npm run test:performance` separately. The default temporary server uses isolated data. Repeat the URL check with `OMJI_CHECK_URL` pointed at a staging copy with the actual CMS. Follow the [deployment guide](DEPLOYMENT_GUIDE.md) for the production checks and approval step.