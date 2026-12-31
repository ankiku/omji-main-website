export const prerender = false;
import fs from 'fs';
import path from 'path';
import { getDataPath } from '../../lib/data-store.js';

const DATA_FILE = getDataPath('analytics.json');
const ALLOWED_EVENTS = new Set([
  'whatsapp_click',
  'phone_click',
  'lead_submit',
  'site_visit_request',
  'estimate_download',
  'project_gallery',
  'register_section',
  'model_interaction',
  'calculator_used',
  'instagram_follow_click',
  'page_cta_click',
]);

function readEvents() {
  if (!fs.existsSync(DATA_FILE)) return [];
  try {
    return JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8') || '[]');
  } catch (e) {
    return [];
  }
}

function writeEvents(events) {
  const dir = path.dirname(DATA_FILE);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  // Keep latest 2,000 events bounded so file size stays tiny
  fs.writeFileSync(DATA_FILE, JSON.stringify(events.slice(-2000), null, 2), 'utf-8');
}

export async function GET() {
  const events = readEvents();
  const counts = {};
  for (const ev of events) {
    counts[ev.event] = (counts[ev.event] || 0) + 1;
  }
  return new Response(JSON.stringify({ totalEvents: events.length, counts, recent: events.slice(-25).reverse() }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
}

export async function POST({ request }) {
  try {
    const body = await request.json();
    const eventName = String(body.event || '').trim();
    if (!ALLOWED_EVENTS.has(eventName)) {
      return new Response(JSON.stringify({ error: 'Unsupported event type' }), { status: 400 });
    }
    const events = readEvents();
    events.push({
      event: eventName,
      path: String(body.path || '/').slice(0, 120),
      meta: body.meta && typeof body.meta === 'object' ? body.meta : {},
      timestamp: new Date().toISOString(),
    });
    writeEvents(events);
    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500 });
  }
}
