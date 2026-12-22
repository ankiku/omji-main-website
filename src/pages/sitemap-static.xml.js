import { SITE_CONFIG } from '../lib/site-config';
import { SERVICES_DATA } from '../lib/services-data';
import { getProjects } from '../lib/data-store.js';

export const prerender = false;
export async function GET() {
  const site = SITE_CONFIG.siteUrl;
  const staticPages = [
    { path: '', priority: '1.0', changefreq: 'weekly' },
    { path: '/about', priority: '0.85', changefreq: 'monthly' },
    { path: '/services', priority: '0.9', changefreq: 'weekly' },
    ...SERVICES_DATA.map((s) => ({
      path: `/services/${s.slug}`,
      priority: '0.85',
      changefreq: 'monthly',
    })),
    { path: '/tools', priority: '0.9', changefreq: 'monthly' },
    { path: '/projects', priority: '0.85', changefreq: 'weekly' },
    { path: '/projects/bhavya-gems-and-jewels-sitapura', priority: '0.8', changefreq: 'monthly' },
    { path: '/projects/shyam-nagar-project-jaipur', priority: '0.8', changefreq: 'monthly' },
    { path: '/blog', priority: '0.85', changefreq: 'weekly' },
    { path: '/contact', priority: '0.85', changefreq: 'monthly' },
  ];

  // Also include dynamic project slugs if present
  try {
    const projects = getProjects();
    for (const p of projects) {
      if (p.slug) {
        const path = `/projects/${p.slug}`;
        if (!staticPages.some((sp) => sp.path === path)) {
          staticPages.push({ path, priority: '0.75', changefreq: 'monthly' });
        }
      }
    }
  } catch (e) {}

  const now = new Date().toISOString();
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  ${staticPages
    .map(
      (page) => `
    <url>
      <loc>${site}${page.path}</loc>
      <lastmod>${now}</lastmod>
      <changefreq>${page.changefreq}</changefreq>
      <priority>${page.priority}</priority>
    </url>`
    )
    .join('')}
</urlset>`;

  return new Response(sitemap, {
    headers: {
      'Content-Type': 'application/xml',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}
