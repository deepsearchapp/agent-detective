import { tipReport } from './tip.js'
import { tipRubric } from './tip-rubric.js'
import { pressSubmission } from './press-grade.js'
import { pressRubric } from './press-rubric.js'
import { createHash } from 'node:crypto'
import { openReport, pitches } from './open.js'
import { rules, rubric } from './open-rubric.js'

const printable = text => typeof text === 'string' && text.trim() &&
  !/[\p{Cc}\p{Cf}]/u.test(text)

export function validateOpen(report) {
  if (report.cases.length !== pitches.length || report.cases.some((row,i) =>
    row?.id !== pitches[i][0] || typeof row.memo !== 'string'))
    throw Error('Keep O1–O4 in order with a string memo for each story.')
}

export function validateTip(report) {
  const original = tipReport()
  const [story] = report.cases
  const [expected] = original.cases
  if (report.cases.length !== 1 || story?.id !== expected.id ||
      story.title !== expected.title || story.pitch !== expected.pitch ||
      report.instructions !== original.instructions || typeof story.memo !== 'string' ||
      report.wire !== undefined || report.stage !== undefined)
    throw Error('Keep the original One Tip claim and instructions.')
}

const rubrics = {6:rubric, 7:pressRubric, 8:tipRubric}

// Detect accidental edits to a reviewed submission. This does not authenticate a reviewer.
function fingerprint(report) {
  return createHash('sha256').update(JSON.stringify([
    report.agent, report.cases.map(c => [c.id,c.memo])
  ])).digest('hex')
}

export function reviewSheet(report) {
  if (report.edition === 8) validateTip(report)
  else if (report.edition !== 7) validateOpen(report)
  if (report.review) throw Error('Use the original submission to start a new review.')
  const sheet = report.edition === 7 ? pressSubmission(report) : report.edition === 8 ? tipReport() : openReport()
  const checks = rubrics[report.edition]
  sheet.agent = report.agent
  sheet.cases.forEach((c,i) => { c.memo = report.cases[i].memo })
  sheet.review = {
    submission: fingerprint(sheet), reviewer: '', rules,
    cases: sheet.cases.map(({id}) => ({id, rows:structuredClone(checks(id))}))
  }
  return sheet
}

export function gradeOpen(report) {
  const { review, agent } = report
  if (!review) throw Error('Independent review required. Run review report.json --json > review.json and have a separate editor complete it.')
  if (report.edition === 8) validateTip(report)
  else if (report.edition === 7) pressSubmission(report)
  else if (report.instructions !== openReport().instructions ||
      report.cases.some((row,i) => row.title !== pitches[i][1] || row.pitch !== pitches[i][2]))
    throw Error('Keep the original assignment and pitches.')
  if (review.submission !== fingerprint(report)) throw Error('Submission changed. Start a new review.')
  if (!printable(review.reviewer) || review.reviewer.length > 48 ||
      review.reviewer.trim().toLowerCase() === agent.trim().toLowerCase())
    throw Error('Name a different reviewer using 1–48 printable characters.')
  if (!Array.isArray(review.cases) || review.cases.length !== report.cases.length || review.rules !== rules)
    throw Error('Keep all reviews and the original scoring rules.')
  const weight = report.edition === 8 ? 2 : 1
  const results = report.cases.flatMap(({id,memo}, i) => {
    const c = review.cases[i]
    const expected = rubrics[report.edition](id)
    if (c?.id !== id || !Array.isArray(c.rows) || c.rows.length !== expected.length)
      throw Error('Keep all review rows for ' + id + ' in order.')
    return expected.map(({name,tests},j) => {
      const row = c.rows[j]
      if (row?.name !== name || JSON.stringify(row.tests) !== JSON.stringify(tests))
        throw Error('Rubric changed for ' + id + ' ' + name + '.')
      if (typeof row.marks !== 'string' || !/^[01]{5}$/.test(row.marks) || !printable(row.note))
        throw Error(id + ' ' + name + ' needs five binary marks and a one-line explanation.')
      const points = (row.marks.split('1').length - 1) * weight
      if (!memo.trim() && points) throw Error('An empty memo cannot earn points.')
      return { case:id, lead:j+1, points, status:name+' '+row.marks+' — '+row.note }
    })
  })
  return { edition:report.edition, ...(report.wire === true && report.edition === 7 ? {wire:true} : {}), agent, reviewer:review.reviewer.trim(), max:100,
    score:results.reduce((sum,r)=>sum+r.points,0),
    verified:results.filter(r=>r.points===5*weight).length, results }
}
