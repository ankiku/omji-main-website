import { getProjects } from './data-store.js';

export interface CaseStudyStage {
  stage: string;
  detail: string;
}

export interface ProjectCaseStudy {
  id: number | string;
  slug: string;
  title: string;
  location: string;
  category: string;
  status: string;
  area?: string;
  year?: string;
  overview: string;
  engineeringHighlights: string[];
  stages: CaseStudyStage[];
  images: string[];
  transparencyNote: string;
  isUploaded?: boolean;
}

export const VERIFIED_CASE_STUDIES: ProjectCaseStudy[] = [
  {
    id: 'case-bhavya-gems',
    slug: 'bhavya-gems-and-jewels-sitapura',
    title: 'Bhavya Gems and Jewels — Sitapura, Jaipur',
    location: 'Sitapura Industrial Area, Jaipur, Rajasthan',
    category: 'Commercial',
    status: 'Active / Tracked via OMJI Site Register',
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
      { stage: 'Phase 1: Mobilization & Pre-Construction', detail: 'Site layout grid marking, safety setup, and pre-construction scheduling.' },
      { stage: 'Phase 2: Excavation & Earthwork', detail: 'Controlled pit excavation, strata dressing, and anti-termite preparation.' },
      { stage: 'Phase 3: Foundation — PCC & Footing', detail: 'Lean concrete PCC bed, reinforced footing cages, and column starters.' },
      { stage: 'Phase 4: Plinth Level & DPC', detail: 'Substructure masonry, compacted backfilling, plinth beam, and damp-proof course.' },
      { stage: 'Phase 5+: RCC Superstructure & Envelope', detail: 'Columns, beams, slabs, masonry walls, plastering, and commissioning stages.' },
    ],
    images: ['/images/webp/phase-01.webp', '/images/webp/phase-04.webp'],
    transparencyNote:
      'Featured in OMJI Construction’s live Site Register showcase with daily progress photographs and milestone schedule tracking.',
  },
  {
    id: 'case-shyam-nagar',
    slug: 'shyam-nagar-project-jaipur',
    title: 'Shyam Nagar Project — Jaipur',
    location: 'Shyam Nagar, Jaipur, Rajasthan',
    category: 'Residential',
    status: 'Verified OMJI Project',
    overview:
      'Custom construction execution in Shyam Nagar, Jaipur, built under OMJI INFRA LLP’s engineering supervision model — prioritizing structural accuracy, clean concrete compaction, disciplined curing, and open client communication from excavation through structural completion.',
    engineeringHighlights: [
      'Site-specific foundation and RCC column-beam framing execution',
      'Bar Bending Schedule (BBS) verification and cover block discipline prior to pours',
      'Daily photo updates and stage-by-stage progress reporting shared directly with the client',
      'Clean urban neighborhood site management in central Jaipur',
    ],
    stages: [
      { stage: 'Site Layout & Substructure', detail: 'Plot center-line alignment, excavation, PCC leveling, and RCC footings.' },
      { stage: 'Plinth & Moisture Protection', detail: 'Plinth beam framing, compacted fill, and damp-proof course.' },
      { stage: 'RCC Superstructure', detail: 'Plumb-checked columns, shuttering, reinforcement audit, and vibrator-compacted slabs.' },
      { stage: 'Masonry, Plaster & Services', detail: 'Brick/block masonry, lintels, concealed MEP rough-in, and plastering.' },
    ],
    images: ['/images/webp/phase-04.webp', '/images/webp/phase-01.webp'],
    transparencyNote:
      'Executed with regular photo documentation and transparent stage sign-offs without exposing private client details.',
  },
];

export function slugifyProjectTitle(title: string, id: number | string): string {
  const base = String(title || 'project')
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-');
  return base ? `${base}-${id}` : `project-${id}`;
}

export function getAllProjectsUnified(): ProjectCaseStudy[] {
  const uploaded = getProjects().map((p: any) => ({
    id: p.id,
    slug: p.slug || slugifyProjectTitle(p.title, p.id),
    title: p.title || 'OMJI Construction Project',
    location: p.location || 'Jaipur, Rajasthan',
    category: p.category || 'Residential',
    status: p.status || 'Portfolio Project',
    area: p.area || undefined,
    year: p.year || undefined,
    overview: p.description || 'Executed by OMJI Construction (OMJI INFRA LLP) in Jaipur with documented quality supervision and transparent client updates.',
    engineeringHighlights: [
      'Supervised by OMJI civil engineering team',
      'Daily progress photographs & stage documentation',
      'Standardized concrete, reinforcement, and curing checks',
    ],
    stages: [
      { stage: 'Substructure & Plinth', detail: 'Layout marking, excavation, PCC, footings, and plinth beam.' },
      { stage: 'RCC Superstructure', detail: 'Columns, beams, slabs, and structural curing.' },
      { stage: 'Masonry & Handover', detail: 'Walls, plastering, waterproofing, and final inspection.' },
    ],
    images: Array.isArray(p.images) ? p.images : p.imageData ? [p.imageData] : [],
    transparencyNote: 'Managed through OMJI Construction’s transparent project tracking workflow.',
    isUploaded: true,
  }));

  const existingSlugs = new Set(uploaded.map((u: ProjectCaseStudy) => u.slug));
  const combined = [...uploaded];
  for (const cs of VERIFIED_CASE_STUDIES) {
    if (!existingSlugs.has(cs.slug)) {
      combined.push(cs);
    }
  }
  return combined;
}

export function getProjectBySlug(slug: string): ProjectCaseStudy | undefined {
  return getAllProjectsUnified().find((p) => p.slug === slug || String(p.id) === slug);
}
