export const prerender = false
import fs from 'fs'
import path from 'path'
import { getDataPath } from '../../lib/data-store.js'

const DATA_FILE = getDataPath('contacts.json')
const RATE_WINDOW_MS = 60_000
const MAX_SUBMISSIONS_PER_WINDOW = 5
const ipHits = new Map()

function getContacts() {
  if (!fs.existsSync(DATA_FILE)) return []
  try {
    const data = fs.readFileSync(DATA_FILE, 'utf-8')
    return JSON.parse(data || '[]')
  } catch {
    throw new Error('Unable to read contact storage')
  }
}

function saveContacts(data) {
  const dir = path.dirname(DATA_FILE)
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true })
  const temp = DATA_FILE + '.' + process.pid + '.tmp'
  fs.writeFileSync(temp, JSON.stringify(data, null, 2), 'utf-8')
  fs.renameSync(temp, DATA_FILE)
}

function cleanStr(val, max = 300) {
  if (typeof val !== 'string') return ''
  return val.replace(/[<>]/g, '').trim().slice(0, max)
}

export async function GET() {
  return new Response(JSON.stringify(getContacts()), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  })
}

export async function POST({ request, clientAddress }) {
  try {
    const native = request.headers.get('content-type')?.startsWith('application/x-www-form-urlencoded')
    const payload = native
      ? Object.fromEntries(await request.formData())
      : await request.json().catch(() => null)
    if (!payload || typeof payload !== 'object')
      return Response.json({ error: 'Invalid form.' }, { status: 400 })

    // Spam protection: honeypot check
    if (payload.website_url && String(payload.website_url).trim() !== '') {
      return new Response(JSON.stringify({ success: true }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      })
    }

    // Spam protection: instant bot submit check
    const loadedAt = Number(payload.formLoadedAt || 0)
    if (loadedAt > 0 && Date.now() - loadedAt < 1000) {
      return new Response(JSON.stringify({ error: 'Please wait a moment before submitting.' }), {
        status: 429,
        headers: { 'Content-Type': 'application/json' },
      })
    }

    // Simple in-memory rate limiting per IP
    const ip = clientAddress || request.headers.get('x-forwarded-for') || 'unknown'
    const now = Date.now()
    for (const [key, entries] of ipHits) if (entries.at(-1) < now - RATE_WINDOW_MS) ipHits.delete(key)
    const hits = (ipHits.get(ip) || []).filter((t) => now - t < RATE_WINDOW_MS)
    if (hits.length >= MAX_SUBMISSIONS_PER_WINDOW) {
      return new Response(JSON.stringify({ error: 'Too many requests. Please try again in a minute.' }), {
        status: 429,
        headers: { 'Content-Type': 'application/json' },
      })
    }
    hits.push(now)
    ipHits.set(ip, hits)

    const name = cleanStr(payload.name, 80)
    const phone = cleanStr(payload.phone, 24)
    const digits = phone.replace(/\s/g, '')
    if (
      name.length < 2 ||
      !/^\+?\d{10,15}$/.test(digits) ||
      cleanStr(payload.area).length < 2 ||
      !cleanStr(payload.service) ||
      (payload.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(payload.email))
    ) {
      return new Response(
        JSON.stringify({ error: 'Check your name, phone, plot location, project type and email.' }),
        {
          status: 400,
          headers: { 'Content-Type': 'application/json' },
        },
      )
    }

    const contact = {
      id: Date.now(),
      date: new Date().toISOString(),
      name,
      phone,
      email: cleanStr(payload.email, 120),
      area: cleanStr(payload.area, 120),
      service: cleanStr(payload.service, 100),
      floors: cleanStr(payload.floors, 60),
      plotSize: cleanStr(payload.plotSize, 80),
      budget: cleanStr(payload.budget, 80),
      timeline: cleanStr(payload.timeline, 80),
      enquiryType: cleanStr(payload.enquiryType || 'Free Estimate', 60),
      message: cleanStr(payload.message, 1500),
    }

    const contacts = getContacts()
    contacts.push(contact)
    saveContacts(contacts)
    if (native)
      return new Response(null, { status: 303, headers: { Location: '/contact?received=1#consultation' } })

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    })
  } catch (err) {
    return new Response(
      JSON.stringify({ error: 'We could not save the enquiry. Please call or try again.' }),
      { status: 500 },
    )
  }
}

export async function DELETE({ request }) {
  try {
    const { id } = await request.json()
    let contacts = getContacts()
    contacts = contacts.filter((c) => c.id !== id)
    saveContacts(contacts)

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    })
  } catch (err) {
    return new Response(
      JSON.stringify({ error: 'We could not save the enquiry. Please call or try again.' }),
      { status: 500 },
    )
  }
}
