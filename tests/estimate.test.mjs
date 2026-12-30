import test from 'node:test'
import assert from 'node:assert/strict'
import { estimate } from '../src/lib/estimate.js'
const options = { plot: 150, unit: 'gaj', area: 900, floors: 2, rate: 1949 }
test('Gaj to square feet and two equal storeys', () => {
  const result = estimate(options)
  assert.equal(result.plotSqft, 1350)
  assert.equal(result.totalBudget, 3508200)
  assert.equal(result.totalArea, 1800)
  assert.equal(result.labShare + result.matShare, result.totalBudget)
})
test('metric, fractional rates and exact sum across storeys', () => {
  const result = estimate({
    ...options,
    plot: 92.90304,
    unit: 'sqm',
    area: 700.33,
    rate: 1590.25,
    commercial: true,
    floors: 3,
  })
  assert.ok(Math.abs(result.plotSqft - 1000) < 1e-6)
  assert.equal(result.effectiveRate, 1717.47)
  assert.equal(
    result.floorCosts.reduce((a, b) => a + b),
    result.totalBudget,
  )
})
test('reject nonsensical areas, costs and storeys', () => {
  for (const input of [{ rate: -1 }, { area: 0 }, { floors: 1.5 }, { materials: 101 }, { area: Infinity }])
    assert.throws(() => estimate({ ...options, ...input }), RangeError)
})
