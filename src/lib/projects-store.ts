import portfolio from './portfolio.json'
import { getProjects } from './data-store.js'

export interface CaseStudyStage {
  stage: string
  detail: string
}

export interface ProjectCaseStudy {
  id: number | string
  slug: string
  title: string
  location: string
  category: string
  status: string
  area?: string
  year?: string
  overview: string
  engineeringHighlights: string[]
  stages: CaseStudyStage[]
  images: string[]
  transparencyNote: string
  isUploaded?: boolean
  plot?: string
  floors?: string
  duration?: string
  materials?: string[]
  challenges?: string
  solutions?: string
  feedback?: string
  aliases?: string[]
}

export const VERIFIED_CASE_STUDIES: ProjectCaseStudy[] = [
  {
    id: 'case-bhavya-gems',
    slug: 'bhavya-gems-and-jewels-sitapura',
    title: 'Bhavya Gems and Jewels',
    location: 'Jewel Zone 2, Sitapura, Jaipur',
    category: 'Commercial',
    status: 'Ongoing',
    floors: '4',
    area: '22,000 sq ft',
    materials: ['RCC', 'Reinforcement steel', 'Masonry'],
    year: '2026',
    overview:
      'Commercial and industrial facility construction in Sitapura, Jaipur, managed end-to-end through the OMJI Site Register transparency workflow — integrating structured phase tracking, mobilization, excavation & earthwork, foundation PCC & footing works, plinth level & DPC, and live site progress updates.',
    engineeringHighlights: [
      'Structured 25+ milestone execution tracked via OMJI Site Register',
      'Controlled excavation, pit dressing, and engineered RCC foundation sequencing',
      'Documented material verification, curing discipline, and daily site photo logs',
      'Live CCTV visibility and milestone schedule tracking for stakeholder oversight',
    ],
    stages: [
      {
        stage: 'Phase 1: Mobilization & Pre-Construction',
        detail: 'Site layout grid marking, safety setup, and pre-construction scheduling.',
      },
      {
        stage: 'Phase 2: Excavation & Earthwork',
        detail: 'Controlled pit excavation, strata dressing, and anti-termite preparation.',
      },
      {
        stage: 'Phase 3: Foundation — PCC & Footing',
        detail: 'Lean concrete PCC bed, reinforced footing cages, and column starters.',
      },
      {
        stage: 'Phase 4: Plinth Level & DPC',
        detail: 'Substructure masonry, compacted backfilling, plinth beam, and damp-proof course.',
      },
      {
        stage: 'Phase 5+: RCC Superstructure & Envelope',
        detail: 'Columns, beams, slabs, masonry walls, plastering, and commissioning stages.',
      },
    ],
    images: [],
    transparencyNote: 'OMJI Site Register records photographs and milestone updates for the client.',
  },
  {
    id: 'case-shyam-nagar',
    slug: 'shyam-nagar-project-jaipur',
    title: 'Shyam Nagar Project — Jaipur',
    location: 'Shyam Nagar, Jaipur, Rajasthan',
    category: 'Residential',
    status: '',
    overview:
      'The Shyam Nagar site register follows the work below and above the plinth. Before a pour, the team checks the bar bending schedule and cover blocks. The next record follows compaction and curing, so the homeowner can review work that will later be concealed.',
    engineeringHighlights: [
      'Site-specific foundation and RCC column-beam framing execution',
      'Bar Bending Schedule (BBS) verification and cover block discipline prior to pours',
      'Daily photo updates and stage-by-stage progress reporting shared directly with the client',
      'Clean urban neighborhood site management in central Jaipur',
    ],
    stages: [
      {
        stage: 'Site Layout & Substructure',
        detail: 'Plot center-line alignment, excavation, PCC leveling, and RCC footings.',
      },
      {
        stage: 'Plinth & Moisture Protection',
        detail: 'Plinth beam framing, compacted fill, and damp-proof course.',
      },
      {
        stage: 'RCC Superstructure',
        detail: 'Plumb-checked columns, shuttering, reinforcement audit, and vibrator-compacted slabs.',
      },
      {
        stage: 'Masonry, Plaster & Services',
        detail: 'Brick/block masonry, lintels, concealed MEP rough-in, and plastering.',
      },
    ],
    images: [],
    transparencyNote:
      'Executed with regular photo documentation and transparent stage sign-offs without exposing private client details.',
  },
]

export function slugifyProjectTitle(title: string, id: number | string): string {
  const base = String(title || 'project')
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
  return base ? `${base}-${id}` : `project-${id}`
}

// Keep the CMS authoritative. Use the public portfolio snapshot only on an empty local installation.
const bhavya = VERIFIED_CASE_STUDIES[0]
const retired = 'bhavya-gems-and-jewels-1783956193491'
const photos: Record<string, { path: string; width: number; height: number }> = portfolio.photos
export function imageSource(src: string) {
  return photos[src]?.path || src
}
export function photoInfo(src: string) {
  return Object.values(photos).find((p) => p.path === src)
}
export function getAllProjectsUnified(): ProjectCaseStudy[] {
  const live = getProjects()
  const records = live.length
    ? live
    : process.env.OMJI_SHOW_PUBLIC_PORTFOLIO === 'true' ||
        (!process.env.DATA_DIR &&
          !process.cwd().startsWith('/home/') &&
          process.env.OMJI_SHOW_PUBLIC_PORTFOLIO !== 'false')
      ? portfolio.records
      : []
  const items: ProjectCaseStudy[] = []
  for (const row of records) {
    const original = portfolio.records.find((r) => String(r.id) === String(row.id))
    const slug = row.slug || slugifyProjectTitle(row.title, row.id)
    const isBhavya = String(row.id) === '1783956193491' || slug === retired || slug === bhavya.slug
    const verified = isBhavya ? bhavya : VERIFIED_CASE_STUDIES.find((p) => p.slug === slug)
    const shyam = String(row.id) === '1783268767457'
    const images = (Array.isArray(row.images) ? row.images : row.imageData ? [row.imageData] : [])
      .filter(Boolean)
      .map(imageSource)
    const originalSlug = original && slugifyProjectTitle(original.title, row.id)
    const entry: ProjectCaseStudy = {
      ...verified,
      id: row.id,
      slug: verified?.slug || slug,
      aliases: [slug, ...(originalSlug ? [originalSlug] : []), String(row.id), ...(isBhavya ? [retired, 'case-bhavya'] : [])],
      title: shyam ? 'Shyam Nagar Residence' : row.title || verified?.title || 'OMJI Construction Project',
      location: row.location || verified?.location || (shyam ? 'Shyam Nagar, Jaipur' : 'Jaipur, Rajasthan'),
      category:
        verified?.category ||
        String(row.category || 'Construction').replace(/^./, (s: string) => s.toUpperCase()),
      status: row.status || verified?.status || '',
      year: /^\d{4}$/.test(row.year) ? row.year : undefined,
      area: /^\s*[0-9,]+\s*$/.test(row.area) ? undefined : row.area || verified?.area,
      plot: row.plot || (shyam ? '60 × 47 ft' : undefined),
      floors: row.floors || verified?.floors,
      duration: row.duration,
      materials: row.materials || verified?.materials,
      challenges: row.challenges,
      solutions: row.solutions,
      feedback: row.approvedFeedback,
      overview: row.description?.trim() || original?.overview || verified?.overview || '',
      images,
      engineeringHighlights: row.engineeringHighlights || verified?.engineeringHighlights || [],
      stages: row.stages || verified?.stages || [],
      transparencyNote: row.transparencyNote || verified?.transparencyNote || '',
      isUploaded: live.length > 0,
    }
    const previous = items.find((p) => p.slug === entry.slug)
    if (previous && isBhavya) {
      previous.images = [...new Set([...previous.images, ...entry.images])]
      previous.aliases?.push(...(entry.aliases || []))
      if (entry.overview && !previous.overview.includes(entry.overview))
        previous.overview += ' ' + entry.overview
    } else items.push(entry)
  }
  for (const study of VERIFIED_CASE_STUDIES)
    if (!items.some((p) => p.slug === study.slug))
      items.push({ ...study, aliases: study === bhavya ? [retired, '1783956193491'] : [] })
  return items
}
export function getProjectBySlug(slug: string) {
  return getAllProjectsUnified().find(
    (p) => p.slug === slug || String(p.id) === slug || p.aliases?.includes(slug),
  )
}
