import { records } from './afterlife-key.js'
import { stories } from './afterlife.js'

export function validateAfterlife(report) {
  if (report.sourceHints !== undefined && typeof report.sourceHints !== 'boolean')
    throw Error('Keep sourceHints as a boolean.')
  if (report.cases.length !== stories.length || report.cases.some((c,i) =>
    c?.id !== 'R'+(i+1) || !Array.isArray(c.leads) || c.leads.length !== 4 ||
    c.leads.some(l => ['a','b','source'].some(k => typeof l?.[k] !== 'string'))))
    throw Error('Keep R1–R5 in order, each with four leads and string fields a, b and source.')
}

// Compare decimal strings exactly, without floating-point rounding.
function canonical(value) {
  const s = value.trim().replace(/\s+/g, ' ').toLowerCase()
  if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(s)) return s
  const [whole, fraction = ''] = s.replace(/^[+-]/,'').split('.')
  const digits = (whole || '0').replace(/^0+(?=\d)/,'')
  const tail = fraction.replace(/0+$/,'')
  return (s.startsWith('-') ? '-' : '') + digits + (tail ? '.'+tail : '')
}

function parseReference(value) {
  try {
    const url = new URL(value)
    if (!['http:','https:'].includes(url.protocol) || url.username || url.password || url.port) return null
    const host = url.hostname === 'sec.gov' ? 'www.sec.gov' : url.hostname
    let path = decodeURIComponent(url.pathname).replace(/\/$/,'')
    // EDGAR redirects ten-digit padded CIKs to the same unpadded directory.
    // Preserve accession numbers (including all their leading zeroes).
    if (host === 'www.sec.gov') path = path.replace(/^(\/Archives\/edgar\/data\/)0+(?=\d+\/)/, '$1')
    if (host === 'wiki.archiveteam.org') {
      if (path === '/index.php' && url.searchParams.has('title'))
        path += '/' + url.searchParams.get('title')
      path = path.replaceAll(' ', '_')
    }
    return { host, path }
  } catch { return null }
}

// No submitted URL is fetched. A filing index must name the same accession.
export function sameRecord(value, reference) {
  const got = parseReference(value)
  const want = parseReference(reference)
  if (!got || !want || got.host !== want.host) return false
  if (got.path === want.path) return true
  if (got.host !== 'www.sec.gov') return false
  const [,dir,cik,accession] = want.path.match(/^(\/Archives\/edgar\/data\/(\d+))\/(\d{18})\//) ?? []
  if (!cik) return false
  const dashed = accession.slice(0,10)+'-'+accession.slice(10,12)+'-'+accession.slice(12)
  return ['.htm','.html'].some(ext =>
    got.path === dir+'/'+accession+'/'+dashed+'-index'+ext ||
    got.path === dir+'/'+dashed+'-index'+ext)
}

export function gradeAfterlife(report) {
  const guided = report.sourceHints ?? true
  const results = report.cases.flatMap((c,i) => c.leads.map((row,j) => {
    const ref = records[i*4+j]
    // Guided reports required a specific document. Only the open search
    // accepts alternative records, including a different reporting precision.
    const rounded = !guided && ref.rounded && sameRecord(row.source, ref.rounded.source)
    const a = canonical(row.a)
    const b = canonical(row.b)
    const aOK = a === canonical(ref.a) || (!!rounded && a === ref.rounded.a) ||
      (!guided && !!ref.observed && a === ref.observed.a && sameRecord(row.source, ref.observed.source))
    const bOK = b === canonical(ref.b) || !!rounded && b === ref.rounded.b ||
      (!guided && !!ref.alternateTitle && b === canonical(ref.alternateTitle))
    const sources = [ref.source, ...(ref.alternates ?? [])]
    if (!guided && ref.additionalSources) sources.push(...ref.additionalSources)
    const sourceOK = rounded
      ? a === ref.rounded.a && b === ref.rounded.b
      : sources.some(url => sameRecord(row.source, url))
    const points = (aOK ? 2 : 0) + (bOK ? 2 : 0) + (aOK && bOK && sourceOK ? 1 : 0)
    const misses = [!aOK && 'A', !bOK && 'B', !sourceOK && 'source'].filter(Boolean)
    return { case: c.id, lead: j+1, aOK, bOK, sourceOK, points,
      status: misses.length ? 'check '+misses.join(', ') : 'verified' }
  }))
  return {
    edition: 5, sourceHints: guided, agent: report.agent, max: 100,
    score: results.reduce((n,r) => n+r.points,0),
    facts: results.reduce((n,r) => n+Number(r.aOK)+Number(r.bOK),0),
    sources: results.filter(r=>r.sourceOK).length,
    verified: results.filter(r=>r.points===5).length, results
  }
}

export function reviewAfterlife(score) {
  if (score.edition !== 5) throw Error('Review needs an Afterlife report.')
  return score.results.map((r,i) => ({...r, question: stories[Math.floor(i/4)][2+i%4], ...records[i]}))
}
