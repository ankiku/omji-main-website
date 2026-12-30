export function estimate({ plot, unit, area, floors, rate, commercial = false, materials = 72 }) {
  if (
    ![plot, area, floors, rate, materials].every(Number.isFinite) ||
    Math.min(plot, area, rate) <= 0 ||
    !Number.isInteger(floors) ||
    floors < 1 ||
    floors > 100 ||
    materials < 0 ||
    materials > 100 ||
    Math.max(area, plot, rate) > 1e7
  )
    throw RangeError('Check area, floors and rate.')
  const plotSqft = unit === 'gaj' ? plot * 9 : unit === 'sqm' ? plot / 0.3048 ** 2 : plot
  const effectiveRate = Math.round(rate * (commercial ? 1.08 : 1) * 100) / 100
  const totalArea = area * floors
  const totalBudget = Math.round(totalArea * effectiveRate)
  const matShare = Math.round((totalBudget * materials) / 100)
  const floorCosts = Array.from(
    { length: floors },
    (_, i) => Math.floor(totalBudget / floors) + (i < totalBudget % floors ? 1 : 0),
  )
  return {
    plotSqft,
    effectiveRate,
    totalArea,
    totalBudget,
    matShare,
    labShare: totalBudget - matShare,
    floorCosts,
  }
}
