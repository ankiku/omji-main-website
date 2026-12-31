# Deployment guide

The changes are local. Production deployment requires the owner’s explicit approval.

## Runtime

The renovation branch incorporates the dependency updates from GitHub main at `80ea3ae`. The refreshed lockfile resolves Astro 7.5.5 and @astrojs/node 11.2.3. On Windows, ensure the Microsoft Visual C++ x64 runtime is available to Node. Astro imports the native Satteri binding when it reads its configuration, even when using the unified Markdown processor. If Windows reports a missing native binding, check for the Microsoft runtime before reinstalling dependencies.

Use Node 22.12+ as allowed by the project. Verification used Node 24.19 on Windows. Install with `npm ci` from the lockfile. Keep dev dependencies for build and tests. The Node adapter runs in standalone mode. Start with `npm start` from the repository root after `npm run build`. The legacy `server.mjs` is not the standalone entry. Route traffic through the HTTPS reverse proxy and use the platform-assigned `PORT` and `HOST`. Use `127.0.0.1` for a private local preview.

| Variable | Configuration |
| --- | --- |
| `DATA_DIR` and `UPLOADS_DIR` | Absolute persistent writable directories. Supply both for staging and production. The existing fallback paths in `src/lib/data-store.js` remain. Never point tests at production. |
| `ADMIN_USER` and `ADMIN_PASSWORD` | Private server credentials. Configure both and rotate any previously browser-exposed password before launch. Legacy PUBLIC_ADMIN build values can be read on the server during migration. Remove public variables and rebuild. No hardcoded default. |
| `OMJI_SHOW_PUBLIC_PORTFOLIO` | Set false in production. True enables a local public gallery snapshot only if the live array is empty. The snapshot is used by default for a local install without DATA_DIR. Existing CMS records override it. |
| `PUBLIC_SITE_URL` | Build-time canonical origin, default https://www.omjiconstruction.in. Keep it consistent with proxy redirects and preferred Search Console property. |
| `PUBLIC_GSC_VERIFICATION` and `PUBLIC_BING_VERIFICATION` | Public verification strings, only after ownership is confirmed. |
| `PUBLIC_GA_ID`, `PUBLIC_GTM_ID`, `PUBLIC_CLARITY_ID` | Optional build-time identifiers. Existing GA and GSC settings still take precedence. Keep trackers unset until the privacy and consent configuration is approved. Avoid duplicate tags. |
| `INSTAGRAM_ACCESS_TOKEN` | Optional server token for the authorised account. Managed entries are the fallback. The first request can show managed posts while the remote feed is refreshed in the background. Successful results are cached in memory for ten minutes. |
| Existing integration files | Keep settings, certificates and any authorised service account files outside the public web root. Retain the existing admin integration configuration. Review client-delivered third-party keys before use. |

## Heritage release and previous Google URLs

The current branch adds the Transparency Dashboard at /transparency. The earlier project link remains private. Keep site.omjiconstruction.in on its existing service. The dashboard accepts HTTPS links for that application and opens them directly in the browser. The public page suppresses optional third-party tags and session replay. Test an actual shared link only with the project team's permission.

Before switching DNS or directing public traffic to a release, run the [URL retention checks](URL_AUDIT.md) against a staging server with the production CMS and images mounted. All prior public paths must retain their own matching content and canonical URLs. A local test fixture only checks the routing logic.

## Staging checklist

1. Protect current JSON data, uploads, settings, service-account material and persistent storage by making a private timestamped backup. Verify restore on an isolated staging copy. Do not publish private backups or include them in Git.
2. Configure server credentials and a writable persistent session directory for the Node adapter. Use a single application process for file-backed data or arrange shared sessions and coordinated writes before scaling. Restrict direct server access behind the proxy.
3. Run `npm run build`, `npm run check`, `npm run lint`, `npm test` and `npm run test:browser`. The browser suite starts a loopback server with temporary data and test credentials. Use a local Chrome installation or a Playwright-compatible `CHROME_CHANNEL`. Run `npm run test:performance` separately using `CHROME_PATH` when discovery requires it.
4. Validate sign-in, logout, dashboard CRUD, certificate lookup by ID, reporting, CMS scheduling and existing uploads against authorised staging fixtures. Verify contact storage and any external notifications using test destinations. Never submit a production enquiry for QA.
5. At the reverse proxy, preserve Host and the trusted forwarded protocol. Redirect HTTP and apex traffic in one hop. The app compresses eligible HTML and XML. Enable compression for text assets, cache hashed `/_astro/` files immutably and use revalidation or bounded caching on unversioned images. Never publicly cache admin, report or API responses.
6. Confirm real production permissions, the approved site artwork, image ownership, contact data, map pin and service areas. Inspect the [redirect map](REDIRECT_MAPPING.md). Monitor 404s, server logs, form receipts, site speed and Search Console after an approved release.

## Tracking and recovery

Existing local event names include `phone_click`, `whatsapp_click`, `calculator_used`, `lead_submit` and `instagram_follow_click`. New events include `site_visit_request`, `estimate_download`, `project_gallery` and `model_interaction`. These measure interactions. A call click cannot establish a completed phone conversation. Configure conversions in the approved analytics property. No customer names or enquiry text are sent by these events.

Roll back to the previous approved code artifact if a critical workflow fails. Keep the current persistent JSON and upload volumes mounted, protect admin endpoints, and reconcile new enquiries before any data restore. Never replace customer files with repository defaults. Sign-ins must be renewed after the authentication change.
