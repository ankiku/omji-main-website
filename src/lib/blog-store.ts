import fs from 'fs';
import { getCollection } from 'astro:content';
import { getDataPath } from './data-store.js';

export interface UnifiedBlogPost {
  slug: string;
  title: string;
  excerpt: string;
  cat: string;
  author: string;
  authorRole?: string;
  publishDate: string;
  updatedDate?: string;
  readTime: string;
  image?: string;
  emoji?: string;
  tags?: string[];
  content: string;
  isMarkdown?: boolean;
  toc?: { id: string; text: string; level: number }[];
}

function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .replace(/<[^>]+>/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-');
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

/**
 * Lightweight, safe markdown-to-HTML converter for src/content/blog/*.md articles
 * so markdown articles render cleanly alongside HTML CMS posts from data/blogs.json.
 */
export function renderMarkdownWithToc(md: string): { html: string; toc: { id: string; text: string; level: number }[] } {
  const toc: { id: string; text: string; level: number }[] = [];
  const lines = md.replace(/\r\n/g, '\n').split('\n');
  const out: string[] = [];
  let inUl = false;
  let inOl = false;
  let inTable = false;
  let tableHeaderDone = false;
  let inBlockquote = false;

  const closeLists = () => {
    if (inUl) { out.push('</ul>'); inUl = false; }
    if (inOl) { out.push('</ol>'); inOl = false; }
  };
  const closeTable = () => {
    if (inTable) { out.push('</tbody></table></div>'); inTable = false; tableHeaderDone = false; }
  };
  const closeQuote = () => {
    if (inBlockquote) { out.push('</blockquote>'); inBlockquote = false; }
  };

  const inline = (text: string) => {
    return text
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>')
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/\*([^*]+)\*/g, '<em>$1</em>');
  };

  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i];
    const line = raw.trim();

    if (!line) {
      closeLists();
      closeTable();
      closeQuote();
      continue;
    }

    // Horizontal rule
    if (/^---+$/.test(line)) {
      closeLists(); closeTable(); closeQuote();
      out.push('<hr />');
      continue;
    }

    // Headings ##, ###, ####
    const hMatch = line.match(/^(#{2,4})\s+(.+)$/);
    if (hMatch) {
      closeLists(); closeTable(); closeQuote();
      const level = hMatch[1].length;
      const text = hMatch[2].trim();
      const id = slugifyHeading(text);
      if (level === 2 || level === 3) {
        toc.push({ id, text: text.replace(/\*\*/g, ''), level });
      }
      out.push(`<h${level} id="${id}">${inline(text)}</h${level}>`);
      continue;
    }

    // Markdown table
    if (line.startsWith('|') && line.endsWith('|')) {
      closeLists(); closeQuote();
      const cells = line.slice(1, -1).split('|').map((c) => c.trim());
      if (cells.every((c) => /^:?-+:?$/.test(c))) {
        tableHeaderDone = true;
        continue;
      }
      if (!inTable) {
        inTable = true;
        tableHeaderDone = false;
        out.push('<div class="article-table-wrap"><table class="article-table"><thead><tr>');
        cells.forEach((c) => out.push(`<th>${inline(c)}</th>`));
        out.push('</tr></thead><tbody>');
      } else {
        out.push('<tr>');
        cells.forEach((c) => out.push(`<td>${inline(c)}</td>`));
        out.push('</tr>');
      }
      continue;
    } else {
      closeTable();
    }

    // Blockquote
    if (line.startsWith('>')) {
      closeLists();
      if (!inBlockquote) {
        inBlockquote = true;
        out.push('<blockquote>');
      }
      out.push(`<p>${inline(line.replace(/^>\s?/, ''))}</p>`);
      continue;
    } else {
      closeQuote();
    }

    // Unordered list
    const ulMatch = line.match(/^[-*]\s+(.+)$/);
    if (ulMatch) {
      if (inOl) { out.push('</ol>'); inOl = false; }
      if (!inUl) { out.push('<ul>'); inUl = true; }
      out.push(`<li>${inline(ulMatch[1])}</li>`);
      continue;
    }

    // Ordered list
    const olMatch = line.match(/^\d+\.\s+(.+)$/);
    if (olMatch) {
      if (inUl) { out.push('</ul>'); inUl = false; }
      if (!inOl) { out.push('<ol>'); inOl = true; }
      out.push(`<li>${inline(olMatch[1])}</li>`);
      continue;
    }

    // Raw HTML block pass-through (e.g. inline SVG diagram)
    if (line.startsWith('<svg') || line.startsWith('<div') || line.startsWith('<figure')) {
      closeLists();
      const blockLines = [raw];
      if (!line.includes('</svg>') && !line.includes('</div>') && !line.includes('</figure>')) {
        const tag = line.startsWith('<svg') ? '</svg>' : line.startsWith('<figure') ? '</figure>' : '</div>';
        while (i + 1 < lines.length) {
          i++;
          blockLines.push(lines[i]);
          if (lines[i].includes(tag)) break;
        }
      }
      out.push(blockLines.join('\n'));
      continue;
    }

    closeLists();
    out.push(`<p>${inline(line)}</p>`);
  }

  closeLists();
  closeTable();
  closeQuote();
  return { html: out.join('\n'), toc };
}

function extractTocFromHtml(html: string): { html: string; toc: { id: string; text: string; level: number }[] } {
  const toc: { id: string; text: string; level: number }[] = [];
  const updatedHtml = html.replace(/<(h[23])([^>]*)>([\s\S]*?)<\/\1>/gi, (match, tag, attrs, inner) => {
    const level = tag.toLowerCase() === 'h2' ? 2 : 3;
    const text = inner.replace(/<[^>]+>/g, '').trim();
    const idMatch = attrs.match(/id=["']([^"']+)["']/i);
    const id = idMatch ? idMatch[1] : slugifyHeading(text);
    toc.push({ id, text, level });
    if (idMatch) return match;
    return `<${tag}${attrs} id="${id}">${inner}</${tag}>`;
  });
  return { html: updatedHtml, toc };
}

function estimateReadTime(text: string): string {
  const words = text.replace(/<[^>]+>/g, ' ').trim().split(/\s+/).filter(Boolean).length;
  const mins = Math.max(3, Math.ceil(words / 200));
  return `${mins} min read`;
}

/** Omit article bodies on listings, or render only the requested article alongside related metadata. */
export async function getAllPublishedBlogs({ bodyFor }: { bodyFor?: string | null } = {}): Promise<UnifiedBlogPost[]> {
  const postsMap = new Map<string, UnifiedBlogPost>();

  // 1. Load static markdown articles from src/content/blog
  try {
    const mdEntries = await getCollection('blog');
    for (const entry of mdEntries) {
      const slug = entry.id.replace(/\.md$/, '');
      const rawBody = entry.body || '';
      const { html, toc } = bodyFor === undefined || bodyFor === slug
        ? renderMarkdownWithToc(rawBody) : { html: '', toc: [] };
      const pubDate = entry.data.date instanceof Date
        ? entry.data.date.toISOString()
        : new Date(entry.data.date).toISOString();

      let img = entry.data.image || '/images/webp/phase-04.webp';
      const webpMatch = img.match(/^\/images\/(phase-0[1-6]|blog-[1-3])\.(png|jpg|jpeg)$/i);
      if (webpMatch) {
        img = `/images/webp/${webpMatch[1]}.webp`;
      }

      postsMap.set(slug, {
        slug,
        title: entry.data.title,
        excerpt: entry.data.description,
        cat: entry.data.category,
        author: entry.data.author,
        publishDate: pubDate,
        readTime: estimateReadTime(rawBody),
        image: img,
        tags: entry.data.tags || [],
        content: html,
        isMarkdown: true,
        toc,
      });
    }
  } catch (e) {
    // Ignore if collection empty
  }

  // 2. Load CMS blogs from data/blogs.json (overrides if same slug)
  try {
    const dataFile = getDataPath('blogs.json');
    if (fs.existsSync(dataFile)) {
      const saved = JSON.parse(fs.readFileSync(dataFile, 'utf-8') || '[]');
      const now = Date.now();
      for (const p of saved) {
        const pubTime = new Date(p.publishDate).getTime();
        if (p.status === 'published' || ((!p.status||p.status==='scheduled') && !isNaN(pubTime) && pubTime <= now)) {
          const { html, toc } = bodyFor === undefined || bodyFor === p.slug
            ? extractTocFromHtml(p.content || '') : { html: '', toc: [] };
          postsMap.set(p.slug, {
            slug: p.slug,
            title: p.title,
            excerpt: p.excerpt || '',
            cat: p.cat || 'Civil Engineering',
            author: p.author || 'OMJI Engineering Team',
            publishDate: p.publishDate || new Date().toISOString(),
            readTime: p.readTime || estimateReadTime(p.content || ''),
            image: p.image,
            emoji: p.emoji,
            tags: p.tags || [],
            content: html,
            isMarkdown: false,
            toc,
          });
        }
      }
    }
  } catch (e) {
    // Ignore read error
  }

  return Array.from(postsMap.values()).sort(
    (a, b) => new Date(b.publishDate).getTime() - new Date(a.publishDate).getTime()
  );
}

export async function getPublishedBlogBySlug(slug: string): Promise<UnifiedBlogPost | undefined> {
  const all = await getAllPublishedBlogs({ bodyFor: slug });
  return all.find((p) => p.slug === slug);
}

export function sanitizeText(val: unknown): string {
  if (typeof val !== 'string') return '';
  return escapeHtml(val.trim());
}
