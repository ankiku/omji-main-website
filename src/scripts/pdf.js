import { PDFDocument, StandardFonts, rgb } from 'pdf-lib'
import { SITE_CONFIG } from '../lib/site-config'
export async function download(lines) {
  const pdf = await PDFDocument.create(),
    page = pdf.addPage([595, 842])
  const regular = await pdf.embedFont(StandardFonts.Helvetica),
    bold = await pdf.embedFont(StandardFonts.HelveticaBold)
  const brown = rgb(0.13, 0.08, 0.05),
    gold = rgb(0.87, 0.71, 0.46)
  const line = (text, y, size = 12, font = regular, color = brown, x = 42) =>
    page.drawText(
      text
        .replaceAll('₹', 'INR ')
        .replaceAll('·', '-')
        .replace(/[^\x20-\x7E]/g, ' '),
      { x, y, size, font, color },
    )
  page.drawRectangle({ x: 0, y: 710, width: 595, height: 132, color: brown })
  line('OMJI   /   CONSTRUCTION', 788, 21, bold, gold)
  line('Nothing Hidden. Everything Shared.', 753, 13, regular, rgb(1, 1, 1))
  line('Indicative construction estimate', 655, 24, bold)
  lines.forEach(([key, value], i) => {
    const y = 610 - i * 29
    page.drawLine({ start: { x: 42, y: y - 10 }, end: { x: 553, y: y - 10 }, thickness: 0.6, color: gold })
    line(key, y, 11)
    line(value, y, 11, bold, brown, 300)
  })
  line('For planning only. Request an itemised quotation after a site visit.', 139, 11, bold)
  line('Excludes land, taxes, approvals, external services, loose furniture and other extras.', 116, 10)
  line(
    'OMJI INFRA LLP   /   Jaipur   /   ' + SITE_CONFIG.phoneDisplay + '   /   ' + SITE_CONFIG.email,
    64,
    10,
  )
  const url = URL.createObjectURL(new Blob([await pdf.save()], { type: 'application/pdf' }))
  const link = document.createElement('a')
  link.href = url
  link.download = 'OMJI-estimate.pdf'
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 30000)
}
