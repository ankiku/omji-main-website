const archive: Record<string, string> = {
  bungalow: 'White bungalow with a shaded entrance and a garden path',
  courtyard: 'An illuminated arched pavilion beside a pool at dusk',
  'floor-layout': 'View from above of brick partitions and reinforced concrete beams under construction',
  foundation: 'Column reinforcement and foundation work on a residential plot',
  reinforcement: 'Steel reinforcement in place for a concrete pour',
  interior: 'Flooring work inside an unfinished room with recessed service points',
  facade: 'Multi-storey commercial frontage with scaffolding along the façade',
}

export function photoAlt(path: string | undefined, fallback: string) {
  if (!path?.startsWith('/images/omji/')) return fallback
  const name = path.slice('/images/omji/'.length).replace(/\.webp$/, '')
  return archive[name] || fallback
}

export const servicePhotos: Record<string, string> = {
  'house-construction-jaipur': 'bungalow',
  'commercial-construction-jaipur': 'facade',
  'foundation-excavation-jaipur': 'foundation',
  'rcc-structural-construction-jaipur': 'reinforcement',
  'turnkey-construction-jaipur': 'interior',
  'luxury-villa-bungalow-construction-jaipur': 'courtyard',
  'peb-shed-construction-jaipur': 'foundation',
  'building-renovation-jaipur': 'interior',
}
