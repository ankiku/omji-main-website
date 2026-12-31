# Redirect map

| Request | Destination | Status |
| --- | --- | --- |
| `/projects/bhavya-gems-and-jewels-1783956193491` | `/projects/bhavya-gems-and-jewels-sitapura` | 301 |
| `/projects/1783956193491` or `/projects/case-bhavya` | Same Sitapura case | 301 |
| `/projects/{stored-id}` where a canonical project slug exists | `/projects/{current-slug}` | 301 |
| Old article form `/blog/view?id={slug}` or `/blog/view?slug={slug}` | `/blog/{slug}` with additional query parameters retained | 301 |
| Old article index `/blog/view` without an article | `/blog` | 301 |
| Original project slug when a known CMS record is renamed | Current canonical URL matched by the original record ID | 301 |
| Non-root GET or HEAD path with trailing slash | Same path without trailing slash with query preserved | 301 |
| Apex .in, both .com hosts, or forwarded HTTP on a public host | Configured HTTPS preferred host with path and query | 308 |
| Unknown project, service, guide or page | Error page | 404 |
| Signed-out dashboard or report request | `/admin` | 303 |

Confirmed duplicate from the [OMJI portfolio](https://www.omjiconstruction.in/projects). The retained page combines stored design and scope details with the existing Site Register stages and uploaded images. Do not delete either source record. Leave `/projects/mr-shripal-ji-jain---shyam-nagar-1783268767457` and `/projects/shyam-nagar-project-jaipur` separate until drawings or a project identifier confirm a match. K Manu & Associates has its own residential entry and is also credited as architect on the Sitapura job. This is insufficient evidence for consolidation.

Configure the same domain policy for static requests at the reverse proxy. Preserve the existing .com mail domain and persistent directory names unless the business verifies a migration.