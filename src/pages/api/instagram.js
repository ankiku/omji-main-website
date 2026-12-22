export const prerender = false;
import fs from 'fs';
import path from 'path';
import { getDataPath } from '../../lib/data-store.js';
import { getInstagramItems } from '../../lib/instagram-store';
import { SITE_CONFIG } from '../../lib/site-config';

const DATA_FILE = getDataPath('instagram.json');

function saveInstagramItems(items) {
  const dir = path.dirname(DATA_FILE);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(DATA_FILE, JSON.stringify(items, null, 2), 'utf-8');
}

export async function GET() {
  return new Response(JSON.stringify(getInstagramItems()), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
}

export async function POST({ request }) {
  try {
    const body = await request.json();
    const title = String(body.title || '').trim();
    const caption = String(body.caption || '').trim();
    const mediaType = ['POST', 'REEL', 'HIGHLIGHT'].includes(body.mediaType) ? body.mediaType : 'POST';
    const imageUrl = String(body.imageUrl || '/images/phase-04.png').trim();
    let permalink = String(body.permalink || SITE_CONFIG.social.instagram).trim();
    if (!permalink.startsWith('https://')) permalink = SITE_CONFIG.social.instagram;

    if (!title) {
      return new Response(JSON.stringify({ error: 'Title is required' }), { status: 400 });
    }

    const existing = fs.existsSync(DATA_FILE)
      ? JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8') || '[]')
      : getInstagramItems();

    const item = {
      id: `ig-${Date.now()}`,
      title,
      caption: caption || 'Site progress highlight from OMJI Construction, Jaipur.',
      mediaType,
      imageUrl,
      permalink,
      location: String(body.location || 'Jaipur, Rajasthan').trim(),
    };

    existing.unshift(item);
    saveInstagramItems(existing);

    return new Response(JSON.stringify({ success: true, item }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500 });
  }
}

export async function DELETE({ request }) {
  try {
    const { id } = await request.json();
    const existing = fs.existsSync(DATA_FILE)
      ? JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8') || '[]')
      : [];
    const filtered = existing.filter((x) => x.id !== id);
    saveInstagramItems(filtered);
    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500 });
  }
}
