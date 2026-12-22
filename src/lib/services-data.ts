export interface ServiceItem {
  slug: string;
  num: string;
  icon: string;
  title: string;
  shortTitle: string;
  heroTitle: string;
  metaTitle: string;
  metaDescription: string;
  keywords: string[];
  summary: string;
  detailedIntro: string;
  idealFor: string;
  imageKey: string;
  deliverables: string[];
  engineeringSpecs: { label: string; value: string }[];
  processSteps: { title: string; detail: string }[];
  faqs: { question: string; answer: string }[];
}

export const SERVICES_DATA: ServiceItem[] = [
  {
    slug: 'house-construction-jaipur',
    num: '01',
    icon: '📐',
    title: 'House Construction in Jaipur',
    shortTitle: 'Residential & Home Construction',
    heroTitle: 'Residential & Turnkey House Construction in Jaipur',
    metaTitle: 'House Construction Company in Jaipur — Turnkey & Custom Homes | OMJI Construction',
    metaDescription:
      'Engineering-driven house construction in Jaipur by OMJI INFRA LLP. Transparent BOQ pricing, daily site photos, live CCTV access, OPC 53 cement & Fe 500D steel.',
    keywords: [
      'house construction in Jaipur',
      'residential construction company Jaipur',
      'best construction company in Jaipur',
      'turnkey construction Jaipur',
    ],
    summary:
      'End-to-end residential home building in Jaipur — from plot survey, excavation, and RCC frame to masonry, plastering, and complete handover with daily digital updates.',
    detailedIntro:
      'Building a family home in Jaipur requires careful attention to local soil strata, extreme summer thermal loads, and JDA/municipal structural norms. At OMJI Construction (OMJI INFRA LLP), every residential project follows a documented engineering schedule backed by the OMJI Site Register — giving homeowners daily site photographs, curing logs, cube test records, and live CCTV access where available.',
    idealFor: 'Plot owners and families planning custom villas, duplexes, or multi-storey homes across Jaipur',
    imageKey: 'phase-01',
    deliverables: [
      'Plot survey, layout marking & excavation supervision',
      'Soil-appropriate PCC & RCC isolated/raft foundation',
      'Fe 500D TMT steel reinforcement & M20/M25/M30 concrete casting',
      'AAC block or fly-ash brick masonry with plumb & line checks',
      'Internal/external plastering, waterproofing & finishing coordination',
      'Daily WhatsApp & OMJI Site Register progress updates',
    ],
    engineeringSpecs: [
      { label: 'Structural Concrete', value: 'M20 / M25 / M30 as per structural drawing' },
      { label: 'Reinforcement Steel', value: 'Fe 500D TMT bars with bar-bending verification' },
      { label: 'Cement Grade', value: 'OPC 53 / PPC from approved manufacturers' },
      { label: 'Site Transparency', value: 'Daily photo log, material register & live CCTV where enabled' },
    ],
    processSteps: [
      { title: 'Plot Inspection & Scope Freeze', detail: 'Site measurement, level check, soil evaluation, and clear Bill of Quantities (BOQ).' },
      { title: 'Substructure & Plinth', detail: 'Controlled excavation, anti-termite treatment, PCC bed, footing casting, plinth beam, and DPC.' },
      { title: 'Superstructure & Masonry', detail: 'Column, beam, and slab casting with 28-day curing discipline, followed by masonry and lintels.' },
      { title: 'Services, Finishing & Handover', detail: 'Plumbing, electrical conduits, plastering, waterproofing, flooring, paint, and final snag audit.' },
    ],
    faqs: [
      {
        question: 'How does OMJI Construction keep homeowners updated during house construction in Jaipur?',
        answer: 'Every project uses our OMJI Site Register workflow — sharing daily site photographs, stage checklists, material arrival logs, and live CCTV access where site power and internet are provisioned.',
      },
      {
        question: 'Do you handle both labour-rate (grey structure) and turnkey house construction in Jaipur?',
        answer: 'Yes. We execute structural/grey-structure contracts as well as complete turnkey residential construction based on clearly documented material specifications and milestone schedules.',
      },
    ],
  },
  {
    slug: 'commercial-construction-jaipur',
    num: '02',
    icon: '🏢',
    title: 'Commercial Building Construction in Jaipur',
    shortTitle: 'Commercial Construction',
    heroTitle: 'Commercial Building Construction in Jaipur',
    metaTitle: 'Commercial Construction Company in Jaipur — Showrooms, Offices & Complexes | OMJI Construction',
    metaDescription:
      'Trusted commercial building contractors in Jaipur for offices, showrooms, retail complexes, and commercial spaces. Engineered RCC frames, milestone tracking & strict quality control.',
    keywords: [
      'commercial construction company Jaipur',
      'commercial building contractor Rajasthan',
      'building construction contractors in Jaipur',
    ],
    summary:
      'High-load commercial buildings, showrooms, offices, and retail spaces in Jaipur engineered for heavy footfall, clean spans, and disciplined milestone delivery.',
    detailedIntro:
      'Commercial projects demand predictable schedules, clean column-free spans, basement or stilt parking engineering, and strict compliance with structural drawings. OMJI INFRA LLP partners with Jaipur business owners and developers to deliver showrooms, offices, and institutional structures with documented quality audits and real-time progress visibility.',
    idealFor: 'Business owners, showroom developers, and commercial plot holders in Jaipur and Rajasthan',
    imageKey: 'phase-04',
    deliverables: [
      'Basement, stilt parking & multi-storey RCC frame execution',
      'High-span beam & slab formwork with precision levelling',
      'Fire-shaft, lift-well & MEP service core civil work',
      'Facade preparation, glazing-ready openings & external plaster',
      'Milestone-linked progress reporting for investors & partners',
      'Dedicated site engineer & material reconciliation logs',
    ],
    engineeringSpecs: [
      { label: 'Concrete Execution', value: 'RMC / batch-mixed concrete with slump & cube testing' },
      { label: 'Formwork', value: 'Steel/plywood shuttering checked for plumb and soffit level' },
      { label: 'Reporting', value: 'Weekly milestone summaries + daily site photo register' },
      { label: 'Service Area', value: 'Tonk Road, Mansarovar, Vaishali Nagar, Sitapura, C-Scheme & across Jaipur' },
    ],
    processSteps: [
      { title: 'Feasibility & Drawing Review', detail: 'Coordination with structural and MEP consultants before mobilization.' },
      { title: 'Deep Excavation & Substructure', detail: 'Shoring/safety checks, footing mats, retaining walls, and waterproofing.' },
      { title: 'Multi-Floor RCC Framing', detail: 'Cycle-planned column and slab pours with third-party cube testing.' },
      { title: 'Envelope & Handover', detail: 'Masonry, shafts, screed, waterproofing, and stage-wise handover.' },
    ],
    faqs: [
      {
        question: 'Can OMJI Construction execute multi-storey commercial buildings with basements in Jaipur?',
        answer: 'Yes. We execute multi-storey commercial RCC structures including retaining walls, basements, stilt parking, lift cores, and commercial floor plates according to approved structural designs.',
      },
    ],
  },
  {
    slug: 'industrial-construction-jaipur',
    num: '03',
    icon: '🏭',
    title: 'Industrial & RIICO Construction in Jaipur',
    shortTitle: 'Industrial Construction',
    heroTitle: 'Industrial & Warehouse Construction in Jaipur & RIICO Zones',
    metaTitle: 'Industrial Construction Company in Jaipur — Warehouses, Factories & RIICO Plots | OMJI Construction',
    metaDescription:
      'Industrial construction in Jaipur including Sitapura & VKI RIICO areas. Heavy-duty flooring, PEB civil foundations, factory sheds, and boundary infrastructure.',
    keywords: [
      'industrial construction Jaipur',
      'RIICO plot construction Jaipur',
      'civil contractor in Jaipur',
    ],
    summary:
      'Civil foundations, PEB anchor-bolt pedestals, heavy-duty industrial VDF flooring, factory buildings, and warehouses in Sitapura, VKI, and Rajasthan industrial belts.',
    detailedIntro:
      'With our Jaipur office situated in Vishwakarma Industrial Area (VKI) and active experience in Sitapura Industrial Area, OMJI Construction understands industrial civil engineering inside out — from machine-load foundations and PEB pedestal tolerances to tremix/VDF warehouse floors and compound infrastructure.',
    idealFor: 'Manufacturers, gem & jewellery units, logistics warehouses, and RIICO plot owners',
    imageKey: 'phase-06',
    deliverables: [
      'PEB column pedestals & precision anchor-bolt template fixing',
      'Heavy-load industrial RCC slabs & VDF/tremix flooring',
      'Office-cum-factory RCC blocks & worker amenity civil works',
      'Boundary walls, security gates, storm drains & loading docks',
      'Equipment & machinery foundation pads',
    ],
    engineeringSpecs: [
      { label: 'Industrial Hubs', value: 'VKI Area, Sitapura, Bagru, Shahpura & RIICO corridors' },
      { label: 'Tolerance Control', value: 'Total-station alignment for PEB anchor bolts & plinth levels' },
      { label: 'Flooring', value: 'Reinforced industrial grade concrete slabs with expansion joints' },
      { label: 'Documentation', value: 'Daily material inward register & site safety compliance' },
    ],
    processSteps: [
      { title: 'Layout & Grid Survey', detail: 'Total-station grid marking aligned with PEB and machinery drawings.' },
      { title: 'Substructure & Pedestals', detail: 'Isolated/combined footings and high-accuracy anchor bolt grouting.' },
      { title: 'Industrial Flooring & Utility Blocks', detail: 'Sub-base compaction, polythene sheet, reinforcement mesh, and industrial floor casting.' },
      { title: 'External Infrastructure', detail: 'Compound walls, aprons, drainage, and handover documentation.' },
    ],
    faqs: [
      {
        question: 'Do you handle civil foundations for Pre-Engineered Buildings (PEB) in Jaipur RIICO areas?',
        answer: 'Yes. We execute complete civil works for PEB sheds and factories including excavation, footings, tie beams, anchor-bolt pedestals, plinth walls, and industrial flooring.',
      },
    ],
  },
  {
    slug: 'rcc-structural-construction-jaipur',
    num: '04',
    icon: '🏗️',
    title: 'RCC & Structural Construction in Jaipur',
    shortTitle: 'RCC & Structural Work',
    heroTitle: 'RCC & Structural Contracting in Jaipur',
    metaTitle: 'RCC Contractor in Jaipur — Columns, Beams, Slabs & Structural Framing | OMJI Construction',
    metaDescription:
      'Specialized RCC contractor in Jaipur for earthquake-resistant reinforced concrete structures. Verified bar bending, machine-mixed concrete, vibrator compaction & 28-day curing.',
    keywords: [
      'RCC contractor Jaipur',
      'building construction contractors in Jaipur',
      'civil contractor in Jaipur',
    ],
    summary:
      'Precision reinforced cement concrete (RCC) framing — columns, beams, staircases, lift cores, and slabs built strictly to structural drawings and IS code practices.',
    detailedIntro:
      'A building’s lifespan depends on the discipline of its RCC frame. We treat reinforcement detailing, cover blocks, shuttering alignment, concrete water-cement ratio, needle vibration, and curing duration as non-negotiable engineering checkpoints.',
    idealFor: 'Homeowners, architects, and developers seeking reliable RCC grey-structure execution',
    imageKey: 'phase-04',
    deliverables: [
      'Bar Bending Schedule (BBS) verification before every pour',
      'Proper cover blocks, lap lengths & seismic stirrup hooks (135°)',
      'Plumb-checked column starters and watertight slab shuttering',
      'Mechanical concrete mixing / RMC pour with needle vibration',
      'Ponding & wet hessian curing schedule with photo proof',
    ],
    engineeringSpecs: [
      { label: 'Concrete Mix', value: 'Machine-mixed or RMC M20/M25/M30 with slump check' },
      { label: 'Steel Checks', value: 'Pre-pour engineer checklist signed off with photos' },
      { label: 'Curing Protocol', value: 'Ponding on slabs & wrapped curing on columns' },
      { label: 'Quality Records', value: 'Cube sampling & pour logs in OMJI Site Register' },
    ],
    processSteps: [
      { title: 'Starter & Shuttering Setup', detail: 'Exact alignment marking, shuttering oil, and prop bracing.' },
      { title: 'Steel Tying & Pre-Pour Audit', detail: 'Diameter, spacing, crank, and cover verification before casting.' },
      { title: 'Concrete Pour & Compaction', detail: 'Controlled placement and needle vibration to eliminate honeycombing.' },
      { title: 'Curing & Deshuttering', detail: 'Scheduled wet curing and safe prop removal timelines.' },
    ],
    faqs: [
      {
        question: 'Can we hire OMJI Construction only for RCC structure / grey structure work in Jaipur?',
        answer: 'Yes, we undertake standalone RCC and masonry (grey structure) contracts as well as complete turnkey contracts.',
      },
    ],
  },
  {
    slug: 'foundation-excavation-jaipur',
    num: '05',
    icon: '⛏️',
    title: 'Foundation & Excavation Work in Jaipur',
    shortTitle: 'Foundation & Excavation',
    heroTitle: 'Foundation & Excavation Contractors in Jaipur',
    metaTitle: 'Foundation Contractor in Jaipur — Excavation, PCC, Footing & Plinth | OMJI Construction',
    metaDescription:
      'Reliable foundation and excavation contractor in Jaipur. Controlled earthwork, anti-termite treatment, PCC beds, isolated & raft footings, plinth beams, and DPC.',
    keywords: [
      'foundation contractor Jaipur',
      'civil contractor in Jaipur',
      'house construction in Jaipur',
    ],
    summary:
      'Safe excavation, soil dressing, anti-termite treatment, PCC bed, isolated/combined/raft footings, foundation masonry, backfilling compaction, plinth beam, and DPC.',
    detailedIntro:
      'Jaipur’s terrain varies from sandy loam in western zones to hard strata and rocky outcrops near eastern ridges. Our substructure workflow ensures proper pit dressing, moisture barrier detailing, and accurate column-centre marking so the entire superstructure rises plumb and settlement-free.',
    idealFor: 'New residential, commercial, and industrial plots preparing for substructure execution',
    imageKey: 'phase-02',
    deliverables: [
      'Center-line grid & burji layout marking on plot',
      'Controlled excavation & pit dressing with safety berms',
      'Anti-termite soil treatment & PCC leveling bed',
      'Footing mesh placement, column starter & casting',
      'Plinth masonry, compacted backfilling, plinth beam & DPC',
    ],
    engineeringSpecs: [
      { label: 'PCC Bed', value: 'Lean concrete bed (M10/M15) for clean reinforcement seating' },
      { label: 'Damp Proofing', value: 'Bituminous/waterproofed DPC course at plinth level' },
      { label: 'Compaction', value: 'Layer-wise watering & ramming before ground slab' },
      { label: 'Verification', value: 'Diagonal & center-line audit before footing pour' },
    ],
    processSteps: [
      { title: 'Grid Layout & Excavation', detail: 'Axis marking and mechanized excavation to design depth.' },
      { title: 'PCC & Footing Steel', detail: 'Pit compaction, PCC pour, and footing cage placement.' },
      { title: 'Footing & Neck Columns', detail: 'Concreting, curing, and neck column casting up to plinth.' },
      { title: 'Plinth Beam & Backfill', detail: 'Soil filling, compaction, plinth beam casting, and DPC.' },
    ],
    faqs: [
      {
        question: 'Why are plinth beams and DPC important in Jaipur homes?',
        answer: 'Plinth beams tie columns together at ground level to resist differential settlement, while DPC prevents rising dampness and efflorescence on ground-floor walls.',
      },
    ],
  },
  {
    slug: 'building-renovation-jaipur',
    num: '06',
    icon: '🔨',
    title: 'Building Renovation & Floor Addition in Jaipur',
    shortTitle: 'Renovation & Remodeling',
    heroTitle: 'Building Renovation, Strengthening & Floor Addition in Jaipur',
    metaTitle: 'Building Renovation & Structural Repair in Jaipur | OMJI Construction',
    metaDescription:
      'Structural renovation, extra floor construction, terrace waterproofing, crack rehabilitation, and remodeling in Jaipur by experienced civil engineers.',
    keywords: [
      'building renovation Jaipur',
      'civil contractor in Jaipur',
      'construction project management Jaipur',
    ],
    summary:
      'Structural assessment, extra floor additions, column jacketing, crack rehabilitation, terrace waterproofing, and full home or commercial remodeling in Jaipur.',
    detailedIntro:
      'Renovating an existing structure or adding a floor requires engineering judgment before demolition begins. We inspect existing columns, slabs, dampness sources, and load paths to execute safe remodeling, waterproofing, and structural upgrades.',
    idealFor: 'Owners of existing homes, offices, or commercial buildings across Jaipur',
    imageKey: 'phase-05',
    deliverables: [
      'Visual structural inspection before renovation or vertical extension',
      'Safe dismantling & debris management in occupied neighbourhoods',
      'Rebar anchoring / chemical grouting for structural extensions',
      'Terrace, sunken-slab & bathroom multi-coat waterproofing',
      'Wall remodeling, plaster repair, flooring & elevation upgrades',
    ],
    engineeringSpecs: [
      { label: 'Safety First', value: 'Props & temporary shoring before load-bearing alterations' },
      { label: 'Waterproofing', value: 'Polymer-modified / crystalline systems with pond testing' },
      { label: 'Bonding', value: 'Epoxy/chemical rebar anchoring for extensions' },
      { label: 'Tracking', value: 'Daily before/after photo updates for owners' },
    ],
    processSteps: [
      { title: 'Site & Structural Audit', detail: 'Evaluate existing slab/column capacity and dampness sources.' },
      { title: 'Scope & Sequencing', detail: 'Minimize disruption with clear demolition and rebuild sequence.' },
      { title: 'Structural & Waterproofing Works', detail: 'Strengthening, masonry modifications, and leak-proofing.' },
      { title: 'Finishing & Pond Test', detail: 'Plaster, paint, tiles, and handover verification.' },
    ],
    faqs: [
      {
        question: 'Can you add another floor on an existing house in Jaipur?',
        answer: 'After inspecting the existing foundation/column details and site condition, our engineers advise whether vertical extension is structurally safe or if strengthening measures are needed first.',
      },
    ],
  },
];

export function getServiceBySlug(slug: string): ServiceItem | undefined {
  return SERVICES_DATA.find((s) => s.slug === slug);
}
