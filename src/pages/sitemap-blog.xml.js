import { SITE_CONFIG, absoluteUrl } from '../lib/site-config';
import { getAllPublishedBlogs } from '../lib/blog-store';

export const prerender = false;
export async function GET() {
  const site = SITE_CONFIG.siteUrl;
  let blogs = [];
  try {
    blogs = await getAllPublishedBlogs({ bodyFor: null });
  } catch (e) {
    console.error('Sitemap blog error:', e);
  }

  const escapeXml = (str = '') =>
    String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
  ${blogs
    .map((post) => {
      const imgUrl = post.image
        ? post.image.startsWith('http')
          ? post.image
          : absoluteUrl(post.image)
        : '';
      return `
    <url>
      <loc>${site}/blog/${encodeURIComponent(post.slug)}</loc>
      <lastmod>${new Date(post.updatedDate || post.publishDate).toISOString()}</lastmod>
      <changefreq>monthly</changefreq>
      <priority>0.75</priority>${
        imgUrl
          ? `
      <image:image>
        <image:loc>${escapeXml(imgUrl)}</image:loc>
        <image:title>${escapeXml(post.title)}</image:title>
      </image:image>`
          : ''
      }
    </url>`;
    })
    .join('')}
</urlset>`;

  return new Response(sitemap, {
    headers: {
      'Content-Type': 'application/xml',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}
