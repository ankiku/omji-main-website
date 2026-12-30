import { rates as qualityRates } from '../lib/rates'
import { SITE_CONFIG } from '../lib/site-config'
import { estimate } from '../lib/estimate.js'
const waUrl = SITE_CONFIG.whatsappUrl

;(function () {
  const num = (id) => Math.max(0, parseFloat(document.getElementById(id)?.value || '0') || 0)
  const val = (id) => document.getElementById(id)?.value || ''
  const fmt = (n, dec = 0) =>
    Number(n).toLocaleString('en-IN', { maximumFractionDigits: dec, minimumFractionDigits: dec })

  function trackTool(toolName) {
    if (typeof window.omjiTrack === 'function') {
      window.omjiTrack('calculator_used', { tool: toolName })
    }
  }

  function renderResultCard(targetId, toolTitle, primaryMetric, rows, shareText) {
    const el = document.getElementById(targetId)
    if (!el) return
    const waLink = `${waUrl}?text=${encodeURIComponent(shareText)}`
    el.innerHTML = `
        <div class="tool-res-top">
          <div class="label">${toolTitle} — Indicative Output</div>
          <div class="tool-res-hero">${primaryMetric.value}</div>
          <div class="tool-res-sub">${primaryMetric.label}</div>
        </div>
        <div class="tool-res-rows">
          ${rows
            .map(
              (r) => `
            <div class="tool-res-row">
              <span>${r.label}</span>
              <strong>${r.value}</strong>
            </div>
          `,
            )
            .join('')}
        </div>
        <div class="tool-res-actions">
          <a href="${waLink}" target="_blank" rel="noopener noreferrer" class="btn btn-primary" style="flex:1;justify-content:center;">Send via WhatsApp</a>
          <button type="button" class="btn btn-outline tool-copy-btn" data-copy="${encodeURIComponent(shareText)}">Copy Summary</button>
        </div>
        <div class="tool-res-note">Indicative estimate only — book a free site assessment for an exact BOQ.</div>
      `

    el.querySelector('.tool-copy-btn')?.addEventListener('click', async (e) => {
      const button = e.currentTarget
      const text = decodeURIComponent(button.getAttribute('data-copy') || '')
      try {
        await navigator.clipboard.writeText(text)
        button.textContent = 'Copied ✓'
        setTimeout(() => {
          button.textContent = 'Copy Summary'
        }, 2000)
      } catch {
        button.textContent = 'Could not copy'
      }
    })
  }

  // Tab switching + URL param ?tool=
  const tabBtns = document.querySelectorAll('.tools-nav-btn')
  const panels = document.querySelectorAll('.tool-panel')
  function activateTab(id) {
    tabBtns.forEach((b) => {
      const active = b.getAttribute('data-tool-tab') === id
      b.classList.toggle('active', active)
      b.setAttribute('aria-pressed', active ? 'true' : 'false')
    })
    panels.forEach((p) => p.classList.toggle('active', p.id === `tool-${id}`))
    trackTool(id)
  }
  tabBtns.forEach((b) => {
    b.addEventListener('click', () => {
      const id = b.getAttribute('data-tool-tab')
      if (id) {
        activateTab(id)
        const url = new URL(window.location.href)
        url.searchParams.set('tool', id)
        window.history.replaceState({}, '', url.toString())
      }
    })
  })

  // 1. House Cost Calculator
  document.getElementById('costQuality')?.addEventListener('change', () => {
    const q = val('costQuality')
    const rateInput = document.getElementById('costRate')
    if (rateInput && qualityRates[q]) rateInput.value = qualityRates[q]
    calcCost()
  })
  function calcCost() {
    const plot = num('costPlotSize'),
      unit = val('costPlotUnit'),
      area = num('costBuiltup'),
      floors = num('costFloors'),
      rate = num('costRate'),
      cat = val('costCategory'),
      materials = num('costShare')
    const dest = document.getElementById('costResults')
    let result
    try {
      result = estimate({ plot, unit, area, floors, rate, commercial: cat === 'commercial', materials })
    } catch {
      dest.textContent = 'Enter a positive plot size, floor area and rate.'
      return
    }
    const { plotSqft, totalArea, totalBudget, effectiveRate, matShare, labShare, floorCosts } = result
    const date = new Date().toLocaleDateString('en-IN', {
      timeZone: 'Asia/Kolkata',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    })
    const money = (n) => '₹' + n.toLocaleString('en-IN', { maximumFractionDigits: 2 })
    const lines = [
      ['Estimate date', date],
      ['Category / finish', cat + ' / ' + val('costQuality')],
      ['Plot area', fmt(plotSqft, 2) + ' sq ft (' + fmt(plotSqft / 9, 2) + ' Gaj)'],
      ['Total built-up area', fmt(totalArea, 2) + ' sq ft'],
      ['Effective rate' + (cat === 'commercial' ? ' (+8%)' : ''), money(effectiveRate) + ' per sq ft'],
      ...floorCosts.map((amount, i) => [i ? 'Floor ' + i : 'Ground floor', money(amount)]),
      ['Materials (' + materials + '%)', money(matShare)],
      ['Labour (' + (100 - materials) + '%)', money(labShare)],
      ['Indicative total', money(totalBudget)],
    ]
    const summary = 'OMJI planning estimate, Jaipur\n' + lines.map(([k, v]) => k + ' — ' + v).join('\n')
    renderResultCard(
      'costResults',
      'Construction estimate',
      { value: money(totalBudget), label: '₹' + (totalBudget / 100000).toFixed(2) + ' lakh · ' + date },
      lines.slice(1, -1).map(([label, value]) => ({ label, value })),
      summary,
    )
    const chart = document.createElement('div')
    chart.className = 'budget-chart'
    chart.style.setProperty('--share', materials + '%')
    chart.setAttribute('role', 'img')
    chart.setAttribute('aria-label', 'Materials ' + materials + '%, labour ' + (100 - materials) + '%')
    chart.textContent = materials + '% materials / ' + (100 - materials) + '% labour'
    dest.querySelector('.tool-res-top').append(chart)
    const download = document.createElement('button')
    download.className = 'btn btn-outline'
    download.textContent = 'Download PDF'
    download.onclick = async () => {
      download.disabled = true
      try {
        const pdf = await import('./pdf.js')
        await pdf.download(lines)
        window.omjiTrack?.('estimate_download', { tool: 'cost' })
      } catch (error) {
        console.warn(error)
        download.textContent = 'Retry PDF download'
      } finally {
        download.disabled = false
      }
    }
    const quote = document.createElement('a')
    quote.href = '/contact?estimate=' + encodeURIComponent(summary)
    quote.className = 'btn btn-primary'
    quote.textContent = 'Request detailed quotation'
    dest.querySelector('.tool-res-actions').append(download, quote)
  }
  // 2. Concrete Calculator
  const concreteMixes = {
    M15: { label: 'M15 (1:2:4)', c: 1, s: 2, a: 4 },
    M20: { label: 'M20 (1:1.5:3)', c: 1, s: 1.5, a: 3 },
    M25: { label: 'Volume reference (1:1:2)', c: 1, s: 1, a: 2 },
  }
  function calcConcrete() {
    const unit = val('concUnit')
    const depthLbl = document.getElementById('concDepthLabel')
    if (depthLbl)
      depthLbl.textContent = unit === 'ft' ? 'Depth / Thickness (Inches)' : 'Depth / Thickness (mm)'
    const L = num('concL')
    const W = num('concW')
    const D = num('concD')
    const waste = num('concWaste')
    const grade = concreteMixes[val('concGrade')] || concreteMixes.M20

    let wetM3
    if (unit === 'ft') {
      wetM3 = L * W * (D / 12) * 0.028316846592
    } else {
      wetM3 = L * W * (D / 1000)
    }
    wetM3 = wetM3 * (1 + waste / 100)
    const wetCft = wetM3 * (1 / 0.028316846592)
    const dryM3 = wetM3 * 1.54
    const parts = grade.c + grade.s + grade.a
    const cementM3 = (grade.c / parts) * dryM3
    const cementBags = cementM3 / 0.0347
    const sandCft = (grade.s / parts) * dryM3 * (1 / 0.028316846592)
    const aggCft = (grade.a / parts) * dryM3 * (1 / 0.028316846592)

    const summary = `OMJI Concrete Estimate (${grade.label}):\nWet Volume (incl. ${waste}% allowance): ${wetM3.toFixed(2)} m³ (${wetCft.toFixed(1)} cft)\nCement: ${Math.ceil(cementBags)} bags (50kg) | Sand: ${sandCft.toFixed(1)} cft | Aggregate: ${aggCft.toFixed(1)} cft`

    renderResultCard(
      'concreteResults',
      'Concrete & Mix Quantities',
      {
        value: `${wetM3.toFixed(2)} m³`,
        label: `Wet Concrete Volume (${wetCft.toFixed(1)} cu.ft)`,
      },
      [
        { label: 'Dry Material Volume (×1.54)', value: `${dryM3.toFixed(2)} m³` },
        {
          label: 'Cement Required (50 kg bags)',
          value: `${Math.ceil(cementBags)} bags (${cementBags.toFixed(1)})`,
        },
        {
          label: 'River Sand / M-Sand',
          value: `${sandCft.toFixed(1)} cft (${(sandCft / (1 / 0.028316846592)).toFixed(2)} m³)`,
        },
        {
          label: 'Coarse Aggregate (20mm/10mm)',
          value: `${aggCft.toFixed(1)} cft (${(aggCft / (1 / 0.028316846592)).toFixed(2)} m³)`,
        },
        { label: 'Selected Mix Ratio', value: grade.label },
      ],
      summary,
    )
  }

  // 3. Cement Calculator
  const cemSpecs = {
    plaster12: {
      label: '12 mm Plaster (1:4)',
      mode: 'area',
      thickM: 0.012,
      dryFactor: 1.33,
      c: 1,
      s: 4,
      a: 0,
    },
    plaster15: {
      label: '15 mm Plaster (1:5)',
      mode: 'area',
      thickM: 0.015,
      dryFactor: 1.33,
      c: 1,
      s: 5,
      a: 0,
    },
    brick230: {
      label: '9" Brickwork Mortar (1:6)',
      mode: 'wall',
      thickM: 0.23,
      mortarRatio: 0.25,
      dryFactor: 1.33,
      c: 1,
      s: 6,
      a: 0,
    },
    brick115: {
      label: '4.5" Brickwork Mortar (1:4)',
      mode: 'wall',
      thickM: 0.115,
      mortarRatio: 0.25,
      dryFactor: 1.33,
      c: 1,
      s: 4,
      a: 0,
    },
    pcc: { label: 'PCC Bed (1:4:8)', mode: 'vol', dryFactor: 1.54, c: 1, s: 4, a: 8 },
    rcc: { label: 'RCC M20 (1:1.5:3)', mode: 'vol', dryFactor: 1.54, c: 1, s: 1.5, a: 3 },
    screed: {
      label: '40 mm Floor Screed (1:4)',
      mode: 'area',
      thickM: 0.04,
      dryFactor: 1.33,
      c: 1,
      s: 4,
      a: 0,
    },
  }
  function calcCement() {
    const type = val('cemType')
    const spec = cemSpecs[type] || cemSpecs.plaster12
    const lbl = document.getElementById('cemAreaLabel')
    if (lbl) lbl.textContent = spec.mode === 'vol' ? 'Concrete Volume (cu.m)' : 'Wall / Floor Area (sq ft)'
    const inputVal = num('cemArea')
    const waste = num('cemWaste')

    let wetM3
    if (spec.mode === 'vol') {
      wetM3 = inputVal
    } else if (spec.mode === 'wall') {
      wetM3 = inputVal * 0.09290304 * spec.thickM * (spec.mortarRatio || 0.25)
    } else {
      wetM3 = inputVal * 0.09290304 * (spec.thickM || 0.012)
    }
    const dryM3 = wetM3 * spec.dryFactor * (1 + waste / 100)
    const parts = spec.c + spec.s + spec.a
    const cemM3 = (spec.c / parts) * dryM3
    const bags = cemM3 / 0.0347
    const sandCft = (spec.s / parts) * dryM3 * (1 / 0.028316846592)
    const aggCft = (spec.a / parts) * dryM3 * (1 / 0.028316846592)

    const rows = [
      { label: 'Application', value: spec.label },
      { label: 'Cement Weight', value: `${fmt(bags * 50, 0)} kg` },
      { label: 'Dry Mortar / Mix Volume', value: `${dryM3.toFixed(2)} m³` },
      { label: 'Sand Required', value: `${sandCft.toFixed(1)} cft` },
    ]
    if (spec.a > 0) rows.push({ label: 'Aggregate Required', value: `${aggCft.toFixed(1)} cft` })

    const summary = `OMJI Cement Estimate (${spec.label}):\nInput: ${inputVal} | Cement: ${Math.ceil(bags)} bags (50kg) | Sand: ${sandCft.toFixed(1)} cft`
    renderResultCard(
      'cementResults',
      'Cement Requirement',
      {
        value: `${Math.ceil(bags)} Bags`,
        label: `50 kg Cement Bags (${bags.toFixed(1)} exact)`,
      },
      rows,
      summary,
    )
  }

  // 4. Steel / Rebar Calculator
  function calcSteel() {
    const D = num('steelDia')
    const unit = val('steelUnit')
    const lenRaw = num('steelLen')
    const count = num('steelCount')
    const waste = num('steelWaste')

    const lenM = unit === 'ft' ? lenRaw * 0.3048 : lenRaw
    const unitWt = (D * D) / 162 // kg/m
    const totalLenM = lenM * count
    const netKg = totalLenM * unitWt
    const grossKg = netKg * (1 + waste / 100)

    const summary = `OMJI Steel Rebar Estimate:\n${count} bars × ${lenRaw} ${unit} (${D}mm dia)\nTotal Weight (incl. ${waste}% wastage): ${grossKg.toFixed(1)} kg (${(grossKg / 1000).toFixed(3)} MT)`

    renderResultCard(
      'steelResults',
      'Reinforcement Steel Weight',
      {
        value: `${fmt(grossKg, 1)} kg`,
        label: `Total Weight incl. ${waste}% wastage (${(grossKg / 1000).toFixed(3)} MT)`,
      },
      [
        { label: 'Unit Weight (D² / 162)', value: `${unitWt.toFixed(3)} kg/m` },
        {
          label: 'Total Bar Length',
          value: `${fmt(totalLenM, 1)} m (${fmt(totalLenM * (1 / 0.3048), 1)} ft)`,
        },
        { label: 'Net Theoretical Weight', value: `${fmt(netKg, 1)} kg` },
        { label: 'Weight in Metric Tonnes', value: `${(grossKg / 1000).toFixed(3)} MT` },
      ],
      summary,
    )
  }

  // 5. Brick / AAC Block Calculator
  const brickSizes = {
    modular: { label: 'Modular Brick (190×90×90)', l: 0.19, w: 0.09, h: 0.09, aac: false },
    traditional: { label: 'Fly-Ash / Clay (230×110×75)', l: 0.23, w: 0.11, h: 0.075, aac: false },
    aac200: { label: 'AAC Block (600×200×200)', l: 0.6, w: 0.2, h: 0.2, aac: true },
    aac100: { label: 'AAC Block (600×200×100)', l: 0.6, w: 0.1, h: 0.2, aac: true },
  }
  function calcBrick() {
    const wallL = num('brickWallL') * 0.3048
    const wallH = num('brickWallH') * 0.3048
    const thickM = num('brickThick') / 1000
    const bSpec = brickSizes[val('brickSize')] || brickSizes.traditional
    const mortarM = num('brickMortar') / 1000
    const waste = num('brickWaste')

    const wallAreaSqft = num('brickWallL') * num('brickWallH')
    const wallVolM3 = wallL * wallH * thickM
    const unitWithMortarVol =
      (bSpec.l + mortarM) * (bSpec.aac ? bSpec.w : bSpec.w + mortarM) * (bSpec.h + mortarM)
    const unitNetVol = bSpec.l * bSpec.w * bSpec.h

    const rawCount = wallVolM3 / unitWithMortarVol
    const totalCount = Math.ceil(rawCount * (1 + waste / 100))
    const mortarWet = Math.max(0, wallVolM3 - rawCount * unitNetVol)
    const mortarDry = mortarWet * 1.33
    const cemBags = ((1 / 7) * mortarDry) / 0.0347
    const sandCft = (6 / 7) * mortarDry * (1 / 0.028316846592)

    const summary = `OMJI Masonry Estimate (${bSpec.label}):\nWall: ${wallAreaSqft.toFixed(0)} sq ft × ${num('brickThick')}mm\nEstimated Units (incl. ${waste}%): ${fmt(totalCount)} nos.`

    renderResultCard(
      'brickResults',
      'Brick / Block Estimate',
      {
        value: `${fmt(totalCount)} Units`,
        label: `${bSpec.label} (incl. ${waste}% wastage)`,
      },
      [
        { label: 'Gross Wall Area', value: `${fmt(wallAreaSqft, 1)} sq ft` },
        { label: 'Gross Wall Volume', value: `${wallVolM3.toFixed(2)} m³` },
        ...(bSpec.aac
          ? [
              { label: 'Wet joint volume', value: mortarWet.toFixed(3) + ' m³' },
              { label: 'Adhesive quantity', value: 'Use supplier coverage' },
            ]
          : [
              { label: 'Dry Mortar Allowance (1:6 ref)', value: `${mortarDry.toFixed(2)} m³` },
              { label: 'Estimated Cement (1:6 ref)', value: `${Math.ceil(cemBags)} bags` },
              { label: 'Estimated Sand (1:6 ref)', value: `${sandCft.toFixed(1)} cft` },
            ]),
      ],
      summary,
    )
  }

  // 6. Paint Calculator
  function calcPaint() {
    const area = num('paintArea')
    const coats = Math.max(1, num('paintCoats'))
    const cov = Math.max(1, num('paintCov'))
    const primer = val('paintPrimer') === 'yes'

    const paintLitres = (area * coats) / cov
    const primerLitres = primer ? area / 100 : 0

    const summary = `OMJI Paint Estimate:\nArea: ${fmt(area)} sq ft | ${coats} coats @ ${cov} sq ft/L\nFinish Paint: ${Math.ceil(paintLitres)} Litres${primer ? ` | Primer: ${Math.ceil(primerLitres)} Litres` : ''}`

    renderResultCard(
      'paintResults',
      'Paint & Primer Requirement',
      {
        value: `${Math.ceil(paintLitres)} Litres`,
        label: `Finish Paint for ${coats} Coat(s) (${paintLitres.toFixed(1)} L exact)`,
      },
      [
        { label: 'Total Wall Area', value: `${fmt(area)} sq ft` },
        { label: 'Total Painted Coverage', value: `${fmt(area * coats)} sq ft` },
        {
          label: 'Primer Required (1 coat)',
          value: primer ? `${Math.ceil(primerLitres)} Litres` : 'Not selected',
        },
        { label: 'Assumed Coverage', value: `${cov} sq ft / L / coat` },
      ],
      summary,
    )
  }

  // 7. Labour Cost Estimator
  const labourRates = { grey: 260, civil: 380, turnkey: 520 }
  document.getElementById('labScope')?.addEventListener('change', () => {
    const s = val('labScope')
    const rEl = document.getElementById('labRate')
    if (rEl && labourRates[s]) rEl.value = labourRates[s]
    calcLabour()
  })
  function calcLabour() {
    const area = num('labArea')
    const rate = num('labRate')
    const mult = parseFloat(val('labFloors') || '1') || 1
    const total = Math.round(area * rate * mult)

    const summary = `OMJI Labour Cost Estimate:\nBuilt-up: ${fmt(area)} sq ft | Rate: ₹${fmt(rate)}/sq ft (×${mult})\nEstimated Total Labour: ₹${fmt(total)}`

    renderResultCard(
      'labourResults',
      'Construction Labour Estimate',
      {
        value: `₹${(total / 100000).toFixed(2)} Lakh`,
        label: `Estimated Total Labour (₹${fmt(total)})`,
      },
      [
        { label: 'Substructure & Excavation (~16%)', value: `₹${fmt(total * 0.16)}` },
        { label: 'RCC Frame & Shuttering (~34%)', value: `₹${fmt(total * 0.34)}` },
        { label: 'Masonry & Plastering (~28%)', value: `₹${fmt(total * 0.28)}` },
        { label: 'Flooring, MEP & Finishing (~22%)', value: `₹${fmt(total * 0.22)}` },
      ],
      summary,
    )
  }

  // 8. Floor & Built-up Area Calculator
  function calcArea() {
    const w = num('areaW')
    const l = num('areaL')
    const cov = Math.min(100, Math.max(10, num('areaCov')))
    const floors = Math.max(1, num('areaFloors'))
    const loading = num('areaLoading')

    const plotSqft = w * l
    const footprint = plotSqft * (cov / 100)
    const totalBuiltup = footprint * floors
    const carpet = totalBuiltup * 0.76
    const superBuiltup = totalBuiltup * (1 + loading / 100)
    const far = totalBuiltup / (plotSqft || 1)

    const summary = `OMJI Area Calculation:\nPlot: ${w}×${l} ft (${fmt(plotSqft)} sq ft / ${fmt(plotSqft / 9, 1)} Gaj)\nTotal Built-up (${floors} floors @ ${cov}%): ${fmt(totalBuiltup)} sq ft | Achieved FAR: ${far.toFixed(2)}`

    renderResultCard(
      'areaResults',
      'Plot & Built-Up Breakdown',
      {
        value: `${fmt(totalBuiltup)} sq ft`,
        label: `Total Built-Up Area across ${floors} Floor(s)`,
      },
      [
        {
          label: 'Plot Area',
          value: `${fmt(plotSqft)} sq ft · ${fmt(plotSqft / 9, 1)} Gaj · ${fmt(plotSqft * 0.09290304, 1)} m²`,
        },
        { label: 'Ground Footprint', value: `${fmt(footprint)} sq ft (${cov}%)` },
        { label: 'Indicative Carpet Area (~76%)', value: `${fmt(carpet)} sq ft` },
        { label: `Super Built-Up (+${loading}% loading)`, value: `${fmt(superBuiltup)} sq ft` },
        { label: 'Achieved FAR / FSI', value: far.toFixed(2) },
      ],
      summary,
    )
  }

  const params = new URLSearchParams(location.search)
  const initial = Number(params.get('area')),
    custom = Number(params.get('rate'))
  if (initial > 0 && initial <= 1000000 && custom > 0 && custom <= 100000) {
    document.getElementById('costBuiltup').value = initial
    document.getElementById('costFloors').value = '1'
    document.getElementById('costRate').value = custom
  }
  document.getElementById('brickSize').addEventListener('change', () => {
    const size = val('brickSize')
    document.getElementById('brickThick').value = {
      aac100: '100',
      aac200: '200',
      traditional: '230',
      modular: '200',
    }[size]
    document.getElementById('brickMortar').value = size.startsWith('aac') ? 3 : 10
  })
  const calculators = {
    cost: calcCost,
    concrete: calcConcrete,
    cement: calcCement,
    steel: calcSteel,
    brick: calcBrick,
    paint: calcPaint,
    labour: calcLabour,
    area: calcArea,
  }

  const defaults = {
    cost: {
      costPlotSize: 1500,
      costPlotUnit: 'sqft',
      costBuiltup: 1150,
      costFloors: '2',
      costCategory: 'residential',
      costQuality: 'standard',
      costRate: qualityRates.standard,
      costShare: 72,
    },
    concrete: { concUnit: 'ft', concGrade: 'M20', concL: 30, concW: 20, concD: 5, concWaste: 5 },
    cement: { cemType: 'plaster12', cemArea: 1000, cemWaste: 10 },
    steel: { steelDia: '12', steelUnit: 'm', steelLen: 12, steelCount: 50, steelWaste: 3 },
    brick: {
      brickWallL: 40,
      brickWallH: 10,
      brickThick: '230',
      brickSize: 'traditional',
      brickMortar: 10,
      brickWaste: 5,
    },
    paint: { paintArea: 2400, paintCoats: '2', paintCov: 120, paintPrimer: 'yes' },
    labour: { labArea: 2300, labScope: 'civil', labRate: 380, labFloors: '1.05' },
    area: { areaW: 30, areaL: 50, areaCov: 75, areaFloors: 2, areaLoading: 20 },
  }

  Object.entries(calculators).forEach(([key, fn]) => {
    const panel = document.getElementById(`tool-${key}`)
    panel?.querySelectorAll('input, select').forEach((inp) => {
      const recalc = () => {
        const invalid = [...panel.querySelectorAll('input[type=number]')].some(
          (el) =>
            el.value === '' ||
            +el.value < Number(el.min) ||
            (el.max && +el.value > Number(el.max)) ||
            +el.value > 10000000 ||
            (['areaFloors', 'steelCount'].includes(el.id) && !Number.isInteger(+el.value)),
        )
        if (invalid) {
          panel.querySelector('.tool-result-card').textContent =
            'Enter valid quantities within the field limits.'
          return
        }
        fn()
      }
      // A blur-time change must not replace the download button between pointerdown and click.
      inp.addEventListener(inp.tagName === 'SELECT' ? 'change' : 'input', recalc)
      inp.addEventListener('change', () => trackTool(key), { once: true })
    })
    fn()
  })

  document.querySelectorAll('.tool-reset-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-reset')
      if (!key || !defaults[key]) return
      Object.entries(defaults[key]).forEach(([id, v]) => {
        const el = document.getElementById(id)
        if (el) el.value = String(v)
      })
      calculators[key]()
    })
  })

  const reqTool = params.get('tool')
  if (reqTool && Object.hasOwn(calculators, reqTool)) activateTab(reqTool)

  // Live 3D Visualizer synced with calculator inputs
  ;(function initTools3D() {
    const vp = document.getElementById('tools3dViewport')
    const canvas = document.getElementById('tools3dCanvas')
    const titleEl = document.getElementById('tools3dTitle')
    const capEl = document.getElementById('tools3dCaption')
    const badgeEl = document.getElementById('tools3dBadge')
    if (!vp || !canvas) return
    const card = document.getElementById('tools3dCard')
    const hide = () => {
      card.hidden = true
    }
    if (!window.WebGL2RenderingContext) {
      hide()
      return
    }
    card.hidden = false
    let visible = false,
      frame = 0
    canvas.addEventListener('webglcontextlost', () => {
      cancelAnimationFrame(frame)
      hide()
    })

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let activeToolId = reqTool && Object.hasOwn(calculators, reqTool) ? reqTool : 'cost'
    let threeMod = null
    let renderer = null
    let scene = null
    let camera = null
    let modelGroup = null
    let theta = 0.65,
      focus = 1.2,
      distance = 10
    let phi = 1.05
    let dragging = false
    let lastX = 0

    function rebuildModel() {
      if (prefersReduced && visible) requestAnimationFrame(render)
      if (!threeMod || !modelGroup) return
      const THREE = threeMod
      while (modelGroup.children.length > 0) {
        const item = modelGroup.children[0]
        item.geometry?.dispose()
        item.material?.dispose()
        modelGroup.remove(item)
      }

      focus = 1.2
      distance = 10
      const matBronze = new THREE.MeshStandardMaterial({ color: 0xdfb460, metalness: 0.55, roughness: 0.3 })
      const matConcrete = new THREE.MeshStandardMaterial({ color: 0x9c958a, roughness: 0.8 })
      const matSlab = new THREE.MeshStandardMaterial({ color: 0x3b3530, roughness: 0.7 })
      const matStone = new THREE.MeshStandardMaterial({ color: 0xede4d4, roughness: 0.65 })
      const matBrick = new THREE.MeshStandardMaterial({ color: 0xa4543c, roughness: 0.85 })
      const matSteel = new THREE.MeshStandardMaterial({ color: 0x9aa6b2, metalness: 0.8, roughness: 0.25 })
      const matGlass = new THREE.MeshPhysicalMaterial({
        color: 0x8dc2d9,
        transparent: true,
        opacity: 0.5,
        roughness: 0.1,
      })

      if (activeToolId === 'cost' || activeToolId === 'labour' || activeToolId === 'area') {
        const floors =
          activeToolId === 'cost'
            ? Math.max(1, num('costFloors'))
            : activeToolId === 'area'
              ? Math.min(10, Math.max(1, Math.round(num('areaFloors'))))
              : parseFloat(val('labFloors')) > 1.1
                ? 4
                : parseFloat(val('labFloors')) > 1
                  ? 2
                  : 1
        const ratio =
          activeToolId === 'area' ? Math.max(0.5, Math.min(1.6, num('areaW') / (num('areaL') || 1))) : 1.15
        const built =
          activeToolId === 'cost'
            ? num('costBuiltup')
            : activeToolId === 'area'
              ? (num('areaW') * num('areaL') * num('areaCov')) / 100
              : num('labArea') / floors
        const scale = Math.min(1.22, Math.max(0.65, Math.sqrt(built / 1150)))
        const w = 3.2 * ratio * scale
        const d = 3.0 * scale
        if (titleEl) titleEl.textContent = `3D Building Massing — ${floors} Floor(s)`
        if (badgeEl) badgeEl.textContent = `${floors} Storey Model`
        if (capEl)
          capEl.textContent = 'Illustrative proportions based on floor count and area. Drag to rotate.'

        focus = floors * 0.51
        distance = Math.max(10, floors * 2.25 + 3)
        const base = new THREE.Mesh(new THREE.BoxGeometry(w + 1.2, 0.2, d + 1.2), matSlab)
        base.position.y = -0.1
        modelGroup.add(base)
        for (let f = 0; f < floors; f++) {
          const y = 0.55 + f * 1.05
          const body = new THREE.Mesh(new THREE.BoxGeometry(w, 0.88, d), matStone)
          body.position.y = y
          const slab = new THREE.Mesh(new THREE.BoxGeometry(w + 0.3, 0.16, d + 0.3), matSlab)
          slab.position.y = y + 0.52
          const win = new THREE.Mesh(new THREE.BoxGeometry(w * 0.62, 0.48, d + 0.04), matGlass)
          win.position.y = y
          modelGroup.add(body, slab, win)
          const trim = (x, z, width, h, depth, material, offset = 0) => {
            const part = new THREE.Mesh(new THREE.BoxGeometry(width, h, depth), material)
            part.position.set(x, y + offset, z)
            modelGroup.add(part)
          }
          trim(-w * 0.29, d * 0.51, w * 0.25, 0.9, 0.15, matBronze)
          for (let n = 0; n < 6; n++) trim(-w * 0.39 + n * w * 0.04, d * 0.55, 0.038, 0.93, 0.08, matSlab)
          trim(w * 0.18, d * 0.5 + 0.18, w * 0.68, 0.08, 0.47, matConcrete, -0.4)
          trim(w * 0.18, d * 0.5 + 0.385, w * 0.68, 0.29, 0.045, matGlass, -0.23)
          for (const x of [0, w * 0.31]) trim(x, d * 0.5 + 0.026, 0.055, 0.76, 0.055, matSlab)
          trim(w * 0.5 + 0.02, 0, 0.05, 0.6, d * 0.7, matGlass)
          for (const z of [-0.3, 0, 0.3]) trim(w * 0.5 + 0.038, z * d, 0.055, 0.65, 0.05, matSlab)
          if (!f) trim(w * 0.08, d * 0.5 + 0.05, w * 0.18, 0.8, 0.085, matBronze, -0.05)
        }
        const roof = new THREE.Mesh(new THREE.BoxGeometry(w * 0.5, 0.12, d * 0.5), matBronze)
        roof.position.y = 0.18 + floors * 1.05
        modelGroup.add(roof)
      } else if (activeToolId === 'concrete' || activeToolId === 'cement') {
        const L = activeToolId === 'concrete' ? Math.min(6, Math.max(1.5, num('concL') / 6)) : 4.2
        const W = activeToolId === 'concrete' ? Math.min(5, Math.max(1.5, num('concW') / 6)) : 3.2
        const D = activeToolId === 'concrete' ? Math.min(2.2, Math.max(0.3, num('concD') / 6)) : 0.7
        if (titleEl) titleEl.textContent = '3D Concrete Slab / Volume Element'
        if (badgeEl) badgeEl.textContent = val('concGrade') || 'Mortar / Mix'
        if (capEl) capEl.textContent = 'Proportional concrete volume & internal steel grid visualization.'

        const block = new THREE.Mesh(new THREE.BoxGeometry(L, D, W), matConcrete)
        block.position.y = D / 2
        const wire = new THREE.Mesh(
          new THREE.BoxGeometry(L + 0.04, D + 0.04, W + 0.04),
          new THREE.MeshBasicMaterial({ color: 0xdfb460, wireframe: true }),
        )
        wire.position.y = D / 2
        modelGroup.add(block, wire)
      } else if (activeToolId === 'steel') {
        const count = Math.min(18, Math.max(2, Math.round(num('steelCount') / 4) || 6))
        const dia = Math.max(0.05, Math.min(0.16, num('steelDia') / 180))
        if (titleEl) titleEl.textContent = `3D TMT Rebar Bundle — ${num('steelDia')}mm`
        if (badgeEl) badgeEl.textContent = `${num('steelCount')} Bars`
        if (capEl) capEl.textContent = 'Bundle preview updates as you change bar diameter and bar count.'

        const cols = Math.ceil(Math.sqrt(count))
        for (let i = 0; i < count; i++) {
          const row = Math.floor(i / cols)
          const col = i % cols
          const bar = new THREE.Mesh(new THREE.CylinderGeometry(dia, dia, 4.8, 10), matSteel)
          bar.rotation.z = Math.PI / 2
          bar.position.set(0, 0.35 + row * (dia * 2.5), (col - cols / 2) * (dia * 2.5))
          modelGroup.add(bar)
        }
      } else if (activeToolId === 'brick') {
        const wallL = Math.min(6, Math.max(1.8, num('brickWallL') / 8))
        const wallH = Math.min(3.4, Math.max(1.2, num('brickWallH') / 4))
        const thick = num('brickThick') >= 200 ? 0.55 : 0.3
        if (titleEl) titleEl.textContent = `3D Masonry Wall (${num('brickThick')}mm)`
        if (badgeEl) badgeEl.textContent = `${num('brickWallL')}×${num('brickWallH')} ft`
        if (capEl)
          capEl.textContent = 'Wall length, height, and thickness scale dynamically with your dimensions.'

        const wall = new THREE.Mesh(new THREE.BoxGeometry(wallL, wallH, thick), matBrick)
        wall.position.y = wallH / 2
        const lintel = new THREE.Mesh(new THREE.BoxGeometry(wallL + 0.1, 0.22, thick + 0.04), matConcrete)
        lintel.position.y = wallH * 0.72
        modelGroup.add(wall, lintel)
      } else {
        if (titleEl) titleEl.textContent = `3D Interior Wall Finish (${num('paintCoats')} Coats)`
        if (badgeEl) badgeEl.textContent = `${fmt(num('paintArea'))} sq ft`
        if (capEl) capEl.textContent = 'Architectural painted wall elevation preview.'

        const panel = new THREE.Mesh(new THREE.BoxGeometry(4.4, 2.6, 0.28), matStone)
        panel.position.y = 1.3
        const trim = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.14, 0.34), matBronze)
        trim.position.y = 2.65
        modelGroup.add(panel, trim)
      }
    }

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (!visible) {
        cancelAnimationFrame(frame)
        return
      }
      if (threeMod) {
        frame = requestAnimationFrame(render)
        return
      }
      if (!canvas.getContext('webgl2')) {
        hide()
        observer.disconnect()
        return
      }
      load()
    })
    let render = () => {},
      started = false
    observer.observe(vp)
    function load() {
      if (started) return
      started = true
      import('three')
        .then((THREE) => {
          threeMod = THREE
          renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true })
          renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
          scene = new THREE.Scene()
          const w = vp.clientWidth || 600
          const h = vp.clientHeight || 220
          renderer.setSize(w, h, false)
          camera = new THREE.PerspectiveCamera(36, w / h, 0.1, 80)

          scene.add(new THREE.AmbientLight(0xffeed6, 0.95))
          const dir = new THREE.DirectionalLight(0xffdca8, 1.4)
          dir.position.set(6, 10, 8)
          scene.add(dir)

          const grid = new THREE.GridHelper(10, 10, 0xdfb460, 0x3b3530)
          grid.position.y = -0.21
          scene.add(grid)

          modelGroup = new THREE.Group()
          scene.add(modelGroup)
          rebuildModel()

          canvas.addEventListener('pointerdown', (e) => {
            dragging = true
            lastX = e.clientX
          })
          window.addEventListener('pointerup', () => {
            dragging = false
          })
          canvas.addEventListener('pointermove', (e) => {
            if (!dragging) return
            theta -= (e.clientX - lastX) * 0.01
            lastX = e.clientX
            if (prefersReduced) render()
          })

          const ro = new ResizeObserver(() => {
            const nw = vp.clientWidth || 600
            const nh = vp.clientHeight || 220
            camera.aspect = nw / nh
            camera.updateProjectionMatrix()
            renderer.setSize(nw, nh, false)
            if (prefersReduced) render()
          })
          ro.observe(vp)

          render = function loop() {
            if (!visible) return
            if (!dragging && !prefersReduced) theta += 0.004
            const r = distance * Math.max(1, 1.15 / camera.aspect)
            camera.position.set(
              r * Math.sin(phi) * Math.sin(theta),
              focus + r * Math.cos(phi),
              r * Math.sin(phi) * Math.cos(theta),
            )
            camera.lookAt(0, focus, 0)
            renderer.render(scene, camera)
            if (!prefersReduced) frame = requestAnimationFrame(loop)
          }
          render()
        })
        .catch(hide)
    }

    tabBtns.forEach((b) => {
      b.addEventListener('click', () => {
        activeToolId = b.getAttribute('data-tool-tab') || 'cost'
        rebuildModel()
      })
    })
    document.querySelectorAll('.tool-panel input, .tool-panel select').forEach((inp) => {
      inp.addEventListener('input', rebuildModel)
      inp.addEventListener('change', rebuildModel)
    })
    document.querySelectorAll('.tool-reset-btn').forEach((btn) => {
      btn.addEventListener('click', () => setTimeout(rebuildModel, 20))
    })
  })()
})()
