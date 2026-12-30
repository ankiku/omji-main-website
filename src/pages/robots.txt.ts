import {absoluteUrl} from '../lib/site-config'
export function GET(){return new Response(`User-agent: *
Allow: /
Disallow: /admin
Disallow: /api/
Disallow: /report/
Disallow: /verify?
Sitemap: ${absoluteUrl('/sitemap.xml')}
`,{headers:{'Content-Type':'text/plain; charset=utf-8'}})}