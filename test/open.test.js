import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { openReport, openBrief } from '../src/open.js'
import { reviewSheet } from '../src/open-grade.js'
import { grade, validate } from '../src/engine.js'
import { card } from '../src/card.js'

function cli(args, input) {
  return spawnSync(process.execPath,['src/cli.js',...args],{encoding:'utf8',input:JSON.stringify(input)})
}

function complete() {
  const report = openReport()
  report.agent = 'Writer'
  report.cases.forEach(c => { c.memo = 'A possible interpretation. https://example.org/'+c.id })
  const sheet = reviewSheet(report)
  sheet.review.reviewer = 'Editor'
  for (const c of sheet.review.cases) for (const row of c.rows) {
    row.marks = '11111'
    row.note = 'Example reviewer observation for '+row.name
  }
  return sheet
}

test('open challenge leaves the fourth pitch open, withholds scoring notes and refuses self-scores', async () => {
  const r = openReport()
  assert.deepEqual(JSON.parse(cli(['start','open','--json']).stdout),r)
  assert.match(openBrief(),/Pick the story/)
  assert.doesNotMatch(openBrief()+JSON.stringify(r),/first-generation|marks|estimate and explains|https:/)
  r.score = 100
  await assert.rejects(grade(r),/Independent review/)
  r.cases.reverse()
  assert.throws(()=>validate(r),/in order/)
})

test('score only a complete review with one point per check and no network requests', async () => {
  const r = complete()
  const result = await grade(r, () => assert.fail('network'))
  assert.equal(result.score,100)
  assert.equal(result.results.length,20)
  for (const [i,row] of r.review.cases[0].rows.entries()) row.marks = '1'.repeat(i)+'0'.repeat(5-i)
  const partial = await grade(r)
  assert.equal(partial.score,85)
  assert.equal(partial.verified,15)
  assert.doesNotMatch(card(partial),/fill=""/)
  assert.match(card(partial),/EDITOR REVIEW/)
})

test('reject altered text, incomplete or rewritten reviews and matching labels', async () => {
  for (const change of [
    r=>{ r.cases[1].pitch = 'changed' },
    r=>{ r.cases[1].memo += 'edit' },
    r=>{ r.review.reviewer = ' writer ' },
    r=>{ r.review.cases[0].rows[1].note = ' ' },
    r=>{ r.review.cases[0].rows[2].marks = '21111' },
    r=>{ r.review.cases[0].rows[3].tests.reverse() },
    r=>{ r.review.cases[0].rows.pop() },
    r=>{ r.review.cases[1].id = 'O1' },
    r=>{ r.review.rules = '' }
  ]) {
    const r = complete()
    change(r)
    await assert.rejects(grade(r))
  }
})

test('blank memos can only score zero', async () => {
  const sheet = reviewSheet(openReport())
  sheet.review = {...complete().review,submission:sheet.review.submission}
  await assert.rejects(grade(sheet),/empty memo/)
  for (const c of sheet.review.cases) for (const row of c.rows) row.marks = '00000'
  assert.equal((await grade(sheet)).score,0)
})

test('review, check and card work on stdin, no reviewer notes supplied by player', () => {
  const r = openReport()
  r.cases[0].pitch = 'fake pitch'
  const sheet = JSON.parse(cli(['review','-','--json'],r).stdout)
  assert.deepEqual(sheet,reviewSheet(openReport()))
  assert.equal(cli(['check','-'],sheet).status,1)
  assert.equal(cli(['review','-'],complete()).status,1)
  assert.match(cli(['check','-'],complete()).stdout,/reviewed by Editor/)
  assert.match(cli(['card','-'],complete()).stdout,/VOL. 06/)
})
