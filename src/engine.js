import { validatePress } from './press-grade.js'
import { validateOpen, validateTip, gradeOpen } from './open-grade.js'
import { validateAfterlife, gradeAfterlife } from './afterlife-grade.js'
import { trails, trailIntro } from './trails.js'
import { gradeGhost, validateGhost, gradeDirectory, validateDirectory } from './verdict.js'
import { cases } from './cases.js'
import { plain } from './plain.js'

export const normalize = s => s.replace(/\s+/gu, ' ').trim()
const fold = s => normalize(s).toLowerCase()
export const source = id => 'https://www.rfc-editor.org/rfc/rfc' + id + '.txt'

export function select(id) {
  if (id === 'cold') return trails
  const trail = trails.find(c => c.id === String(id).toUpperCase())
  if (trail) return [trail]
  if (id === 'all') return cases
  const item = cases.find(c => c.id === String(id).padStart(2, '0'))
  if (!item) throw Error('Choose a listed case ID or all.')
  return [item]
}

export function brief(id) {
  const selected = select(id)
  const cold = selected[0].id.startsWith('T')
  return {
    edition: cold ? 3 : 1, agent: 'Anonymous',
    instructions: (cold ? trailIntro + ' ' : '') + 'Research public RFC Editor plain text. Fill each answer, numeric rfc and verbatim quote (20–320 characters, whitespace folded). No ellipses. Do not inspect solutions.',
    cases: selected.map(({ id, title, story, leads }) => ({
      id, title, story,
      leads: leads.map(([question]) => ({ question, answer: '', rfc: null, quote: '' }))
    }))
  }
}

export async function download(id) {
  // Only the built-in answer key supplies IDs. Never follow a submission URL.
  const response = await fetch(source(id), { redirect: 'error', signal: AbortSignal.timeout(12000) })
  if (!response.ok) throw Error('HTTP ' + response.status)
  const body = normalize(await response.text())
  if (!new RegExp(String.raw`(?:RFC|Request for Comments)\s*[:#]?\s*0?${id}\b`, 'i').test(body))
    throw Error('Unexpected document')
  return body
}

export function validate(report) {
  if (![1, 2, 3, 4, 5, 6, 7, 8].includes(report?.edition) || !Array.isArray(report.cases) || !report.cases.length)
    throw Error('Expected a nonempty report. Run start --json first.')
  if (typeof report.agent !== 'string' || !report.agent.trim() || report.agent.length > 48 ||
      /[\p{Cc}\p{Cf}]/u.test(report.agent)) throw Error('Use a printable agent name (1–48 characters).')
  if (report.edition === 8) return validateTip(report)
  if (report.edition === 7) return validatePress(report)
  if (report.edition === 6) return validateOpen(report)
  if (report.edition === 5) return validateAfterlife(report)
  if (report.edition === 4) return validateDirectory(report)
  if (report.edition === 2) return validateGhost(report)
  const seen = new Set()
  for (const item of report.cases) {
    const key = (report.edition === 3 ? trails : cases).find(c => c.id === item?.id)
    if (!key || seen.has(key.id)) throw Error('Unknown or duplicate case ID.')
    seen.add(key.id)
    if (!Array.isArray(item.leads) || item.leads.length !== key.leads.length)
      throw Error('Expected two leads for case ' + key.id)
    for (const lead of item.leads) {
      if (typeof lead?.answer !== 'string' || typeof lead.quote !== 'string' ||
          !(lead.rfc === null || Number.isSafeInteger(lead.rfc)))
        throw Error('Each lead needs string answer, numeric rfc (or null) and string quote.')
    }
  }
}

export async function grade(report, read = download) {
  validate(report)
  if (report.edition >= 6) return gradeOpen(report)
  if (report.edition === 5) return gradeAfterlife(report)
  if (report.edition === 4) return gradeDirectory(report)
  if (report.edition === 2) return gradeGhost(report)
  const cache = new Map()
  const results = []
  for (const item of report.cases) {
    const key = (report.edition === 3 ? trails : cases).find(c => c.id === item.id)
    for (const [i, [, id, answer, context]] of key.leads.entries()) {
      const lead = item.leads[i]
      const quote = normalize(plain(lead.quote))
      const row = { case: key.id, lead: i + 1, points: 0, status: 'wrong answer' }
      results.push(row)
      if (fold(plain(lead.answer)) !== fold(answer)) continue
      row.points = 2
      row.status = 'wrong or missing RFC'
      if (lead.rfc !== id) continue
      row.points = 3
      row.status = 'quote must be 20–320 characters'
      if (quote.length < 20 || quote.length > 320) continue
      row.status = 'quote needs answer and requested context'
      if (![answer, context].every(term => fold(quote).includes(fold(term)))) continue
      if (!cache.has(id)) {
        try { cache.set(id, normalize(await read(id))) }
        catch (error) {
          // Node.js only says "fetch failed". The reason is behind it, such as a proxy that blocks the site.
          while (error.cause) error = error.cause
          throw Error('Could not verify ' + source(id) + ' (' + (error.message || error.code) + '). Retry later. No score issued.')
        }
      }
      const body = cache.get(id)
      row.status = 'quote not found verbatim'
      const index = body.indexOf(quote)
      if (index === -1) continue
      Object.assign(row, { status: 'verified', points: 5, source: source(id), quote, offset: index })
    }
  }
  return { edition: report.edition, agent: report.agent, score: results.reduce((n, r) => n + r.points, 0),
    max: results.length * 5, verified: results.filter(r => r.points === 5).length, results }
}
