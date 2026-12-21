import { createHash } from 'node:crypto'
import { pressReport, wireReport } from './press.js'
import { late, evening, wireLate, wireEvening } from './press-update.js'

// A coordinator must keep a separate original. This detects accidental edits only.
function seal(report) {
  return createHash('sha256').update(JSON.stringify([
    report.agent, report.instructions, ...report.cases.slice(0,2).map(c => [c.id,c.memo])
  ])).digest('hex')
}

function template(wire, updated) {
  const result = wire ? wireReport() : pressReport()
  if (updated) {
    result.stage = 'late'
    result.update = wire ? wireEvening : evening
    for (const [id,title,pitch] of wire ? wireLate : late)
      result.cases.push({id,title,pitch,memo:''})
  }
  return result
}

export function validatePress(report) {
  const updated = report.stage === 'late'
  const original = template(report.wire,updated)
  if (report.wire !== original.wire || report.stage !== original.stage ||
      report.instructions !== original.instructions || report.cases.length !== original.cases.length ||
      report.cases.some((row,i) => {
        const {id,title,pitch} = original.cases[i]
        return row?.id !== id || row.title !== title || row.pitch !== pitch || typeof row.memo !== 'string'
      })) throw Error('Keep the original Stop Press template, instructions and story order.')
  if (!updated && (report.seal !== undefined || report.update !== undefined || report.review !== undefined))
    throw Error('A first edition cannot contain a reveal or review.')
  if (updated && (report.seal !== seal(report) || report.update !== original.update))
    throw Error('First edition or update changed. Restore the saved reveal.')
}

export function reveal(report) {
  validatePress(report)
  if (report.stage) throw Error('The late edition has already been issued.')
  if (report.cases.some(c=>!c.memo.trim())) throw Error('File both first-edition memos before the reveal.')
  const result = template(report.wire,true)
  result.agent = report.agent
  result.seal = seal(report)
  report.cases.forEach((c,i)=>{ result.cases[i].memo = c.memo })
  return result
}

export function pressSubmission(report) {
  validatePress(report)
  if (report.stage !== 'late') throw Error('Run reveal first.json --json > late.json before review.')
  if (report.cases.some(c=>!c.memo.trim())) throw Error('Complete all four memos before review.')
  const sheet = template(report.wire,true)
  sheet.seal = report.seal
  sheet.agent = report.agent
  report.cases.forEach((c,i)=>{ sheet.cases[i].memo = c.memo })
  return sheet
}
