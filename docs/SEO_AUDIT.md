# Search audit

## Changes

- Retain HTTPS and the www host already used by the [public portfolio](https://www.omjiconstruction.in/projects) and project config. Confirm the preferred host in Search Console before any change. The original brief used the apex domain.
- One server-rendered homepage H1 describes the Jaipur service. Its title, description, internal links and contact actions are available without WebGL. Static and CMS articles, service pages, project galleries and the Sitapura page have independent intents.
- Generate canonical URLs, Open Graph, Twitter metadata, geographic information and en-IN alternate URLs centrally. Use the matching post or project image when available.
- Dynamic sitemap index links to two XML sitemaps. Include generated project slugs, static services and published guides. Eliminate artificial request-time modification dates on static entries. Keep dashboard, private reports, API, verification and calculator query variants out of sitemaps.
- The previous Googlebot-specific allow rule superseded private disallows. The dynamic robots response now applies a common policy. Private routes also require a session. Errors use an actual 404 response and retired project aliases redirect permanently.
- Organization, GeneralContractor/LocalBusiness and WebSite are shared. BreadcrumbList, Service, Article, ImageObject, WebApplication, CollectionPage and FAQPage appear according to the visible page. FAQ markup only describes displayed answers. No ratings or video objects without source evidence. No expectation of FAQ rich results.
- The pages link to the CMS and calculator using the same URLs as before. The full portfolio and guide index are still short enough to expose all links server-side with interactive filtering. Add crawlable pagination when those indexes grow.
- Tracking can be enabled through verified environment identifiers or existing settings. Server event counts remain separate. Confirm ownership and avoid firing identical GA4 tags both directly and through GTM.

## Checks before launch

Use the [redirect map](REDIRECT_MAPPING.md) and the browser test against a staging copy with its actual CMS. Recheck publication dates, email domain, map pin, phone and trading hours. Confirm that HTTP and alternate hosts reach the canonical URL in a single hop at the proxy and that real 404 responses persist. Check rich results and Schema.org validation on the public site after release. The automated checks parse JSON and check types and page metadata. They do not certify search engine eligibility.

Check [Search Console](https://search.google.com/search-console/) and [Bing Webmaster Tools](https://www.bing.com/webmasters/) for ownership, submit `/sitemap.xml` and inspect the canonical targets. Do not use the existing [Google Indexing API](https://developers.google.com/search/apis/indexing-api/v3/using-api) control for ordinary portfolio, guide or service pages. Use normal discovery and URL inspection. Do not publish near-identical locality pages or thin variations based on lot size.