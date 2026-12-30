import fs from 'fs'
import { getDataPath } from './data-store.js'
import { SITE_CONFIG } from './site-config'

export interface InstagramItem {
  id: string
  title: string
  caption: string
  mediaType: 'POST' | 'REEL' | 'HIGHLIGHT'
  imageUrl: string
  permalink: string
  location?: string
}

export function getInstagramItems(): InstagramItem[] {
  try {
    const file = getDataPath('instagram.json')
    if (fs.existsSync(file)) {
      const parsed = JSON.parse(fs.readFileSync(file, 'utf-8') || '[]')
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed
      }
    }
  } catch (e) {}
  return []
}

let cachedMedia: InstagramItem[] = []
let refreshAfter = 0
let refreshing = false

// Keep the authorised feed out of the HTML response's critical path.
// Managed posts stay available while the first remote response is in flight.
export async function fetchAuthorizedInstagramMedia(): Promise<InstagramItem[]> {
  if (!process.env.INSTAGRAM_ACCESS_TOKEN) return getInstagramItems()
  if (!refreshing && Date.now() >= refreshAfter) {
    refreshing = true
    void refreshMedia()
      .then((items) => {
        cachedMedia = items
        refreshAfter = Date.now() + (items.length ? 600000 : 60000)
      })
      .finally(() => {
        refreshing = false
      })
  }
  return cachedMedia.length ? cachedMedia : getInstagramItems()
}

async function refreshMedia(): Promise<InstagramItem[]> {
  const token = process.env.INSTAGRAM_ACCESS_TOKEN
  if (token) {
    try {
      const endpoint = `https://graph.instagram.com/me/media?fields=id,caption,media_type,media_url,thumbnail_url,permalink&limit=8&access_token=${encodeURIComponent(token)}`
      const res = await fetch(endpoint, { signal: AbortSignal.timeout(1500) })
      if (res.ok) {
        const json = await res.json()
        if (Array.isArray(json.data) && json.data.length > 0) {
          return json.data.map((m: any) => ({
            id: String(m.id),
            title: (m.caption || 'OMJI Site Update').split('\n')[0].slice(0, 48),
            caption: (m.caption || 'Construction update from OMJI Construction, Jaipur.').slice(0, 140),
            mediaType: m.media_type === 'VIDEO' ? 'REEL' : 'POST',
            imageUrl: m.thumbnail_url || m.media_url || '/images/phase-04.png',
            permalink: m.permalink || SITE_CONFIG.social.instagram,
            location: 'Jaipur, Rajasthan',
          }))
        }
      }
    } catch (e) {
      // Fall back cleanly to managed local items
    }
  }
  return []
}
