import fs from 'fs';
import { getDataPath } from './data-store.js';
import { SITE_CONFIG } from './site-config';

export interface InstagramItem {
  id: string;
  title: string;
  caption: string;
  mediaType: 'POST' | 'REEL' | 'HIGHLIGHT';
  imageUrl: string;
  permalink: string;
  location?: string;
}

const DEFAULT_ITEMS: InstagramItem[] = [
  {
    id: 'ig-excavation',
    title: 'Site Preparation & Excavation',
    caption: 'Center-line marking and pit dressing before PCC laying in Jaipur.',
    mediaType: 'POST',
    imageUrl: '/images/webp/phase-01.webp',
    permalink: SITE_CONFIG.social.instagram,
    location: 'Jaipur, Rajasthan',
  },
  {
    id: 'ig-foundation',
    title: 'Foundation Footings & Steel',
    caption: 'Reinforced footing cages seated on cover blocks with clean PCC beds.',
    mediaType: 'REEL',
    imageUrl: '/images/webp/phase-02.webp',
    permalink: SITE_CONFIG.social.instagram,
    location: 'Sitapura, Jaipur',
  },
  {
    id: 'ig-rcc',
    title: 'RCC Columns, Beams & Slabs',
    caption: 'Machine-mixed structural concrete casting with pre-pour steel inspection.',
    mediaType: 'HIGHLIGHT',
    imageUrl: '/images/webp/phase-04.webp',
    permalink: SITE_CONFIG.social.instagram,
    location: 'Shyam Nagar, Jaipur',
  },
  {
    id: 'ig-transparency',
    title: 'Daily Site Photo & CCTV Log',
    caption: 'Nothing Hidden. Everything Shared. Real-time client updates every day.',
    mediaType: 'REEL',
    imageUrl: '/images/webp/phase-06.webp',
    permalink: SITE_CONFIG.social.instagram,
    location: 'Jaipur, Rajasthan',
  },
];

export function getInstagramItems(): InstagramItem[] {
  try {
    const file = getDataPath('instagram.json');
    if (fs.existsSync(file)) {
      const parsed = JSON.parse(fs.readFileSync(file, 'utf-8') || '[]');
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (e) {}
  return DEFAULT_ITEMS;
}

export async function fetchAuthorizedInstagramMedia(): Promise<InstagramItem[]> {
  const token = process.env.INSTAGRAM_ACCESS_TOKEN;
  if (token) {
    try {
      const endpoint = `https://graph.instagram.com/me/media?fields=id,caption,media_type,media_url,thumbnail_url,permalink&limit=8&access_token=${encodeURIComponent(token)}`;
      const res = await fetch(endpoint);
      if (res.ok) {
        const json = await res.json();
        if (Array.isArray(json.data) && json.data.length > 0) {
          return json.data.map((m: any) => ({
            id: String(m.id),
            title: (m.caption || 'OMJI Site Update').split('\n')[0].slice(0, 48),
            caption: (m.caption || 'Construction update from OMJI Construction, Jaipur.').slice(0, 140),
            mediaType: m.media_type === 'VIDEO' ? 'REEL' : 'POST',
            imageUrl: m.thumbnail_url || m.media_url || '/images/phase-04.png',
            permalink: m.permalink || SITE_CONFIG.social.instagram,
            location: 'Jaipur, Rajasthan',
          }));
        }
      }
    } catch (e) {
      // Fall back cleanly to managed local items
    }
  }
  return getInstagramItems();
}
