# Retaining OMJI search landing pages

## Jaipur search expansion

The preview now contains 67 articles and 35 other public pages when the nine CMS articles are present. The additions are 36 new guides and four new services. The original 61-path regression inventory remains intact. The [search plan](JAIPUR_SEARCH.md) lists the new pages.

Search Console subsequently became available for the non-www URL-prefix property only. Final web results for 1 September 2025 through 26 December 2026 showed 14 landing URLs, including the older Bhavya slug and the cement calculator query. The new test covers those host redirects and final destinations. The connected prefix does not establish the history of the canonical www host or other domains.

## Initial redesign checks

The public [sitemap index](https://www.omjiconstruction.in/sitemap.xml) linked to [30 site and project pages](https://www.omjiconstruction.in/sitemap-static.xml) and [31 articles](https://www.omjiconstruction.in/sitemap-blog.xml) during this review. [The regression inventory](../tests/public-paths.json) lists all 61 paths. The previous five-page .com sitemap in Git, site navigation, visible search results, older article viewer code, project aliases and calculator links were also reviewed. The new sitemap adds `/transparency`.

The rebuilt preview returned HTTP 200 and a self-referencing www.omjiconstruction.in canonical for all 61 prior routes and the new dashboard. The test also verified both old query formats for all 31 articles, 60 trailing-slash aliases, three Bhavya aliases, and actual 404 responses for unknown articles and projects. See the [redirect map](REDIRECT_MAPPING.md).

Nine of the 31 published articles come from CMS storage. The local preview uses a temporary text copy of these public articles for route checks. The preview uses the public portfolio snapshot. Production must keep its actual JSON files and uploads. No customer data or credentials are included in the inventory. The production CMS continues to control publication. Keep backups before renaming or retiring a post.

## Historical .com domain

The current .in apex redirected to the www .in site. Both .com HTTPS hosts failed the TLS handshake during review. The original .com paths are preserved on the .in host. When requests reach the app, it issues a permanent redirect from either legacy hostname to the configured canonical origin, retaining path and query. A TLS failure occurs before that redirect can run.

Confirm ownership and renew DNS and certificates for both old hostnames where necessary. Point the legacy web hosts to a proxy that returns a single 301 or 308 to the same path and query on https://www.omjiconstruction.in. Keep email records, existing persistent paths and Site Register subdomains intact. Check the www and apex hosts separately. Test old static upload paths at the proxy too.

## Repeating the checks

1. Run `npm run build` and `npm run test:urls`. This uses temporary CMS records to test both article formats and simulates historical host headers against loopback.
2. For the actual release check, set `OMJI_CHECK_URL` to an isolated staging origin containing the real CMS. Run `npm run test:urls`. This mode reads the server's own sitemap and HTML, with no data writes or simulated posts. Review any missing originals before switching traffic. Confirm a representative page's body, images and internal links in addition to its metadata.
3. Export the old domains' indexed pages and historic search landing pages from [Google Search Console](https://search.google.com/search-console/) and compare them with the inventory. Add any other known historical paths and test each against its matching page or a genuine replacement. Avoid blanket redirects to the homepage.
4. After the owner authorises release, recheck old HTTP and HTTPS URLs externally, submit the sitemap, inspect canonical selections and monitor crawl errors. Use Google's [site move guidance](https://developers.google.com/search/docs/crawling-indexing/site-move-with-url-changes).

The sitemaps document known routes. Search Console performance rows only show reported impressions. They cannot certify every URL Google has ever indexed or guarantee ranking continuity.