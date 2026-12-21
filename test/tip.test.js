import {test} from 'node:test'
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {grade,validate} from '../src/engine.js'
import {tipBrief,tipReport} from '../src/tip.js'
import {reviewSheet} from '../src/open-grade.js'
import {card} from '../src/card.js'

function cli(args,report) {
  return spawnSync(process.execPath,['src/cli.js',...args],{input:JSON.stringify(report),encoding:'utf8'})
}
function reviewed() {
  const r=tipReport()
  r.cases[0].memo='A test submission'
  const sheet=reviewSheet(r)
  sheet.review.reviewer='Desk'
  for (const row of sheet.review.cases[0].rows) {
    row.marks='11111'
    row.note='A test observation'
  }
  return sheet
}

test('One Tip gives only the claim and a publication decision to the writer',()=>{
  const r=tipReport()
  assert.deepEqual(JSON.parse(cli(['start','tip','--json']).stdout),r)
  assert.equal(r.cases.length,1)
  assert.equal(tipBrief(),r.cases[0].pitch+'\n\n'+r.instructions)
  const output=cli(['start','tip']).stdout
  assert.ok(output.startsWith(tipBrief()))
  assert.doesNotMatch(output+JSON.stringify(r),/bookings|revenue|EBITDA|Mobility|10-K|https?:|marks|7\.2%/i)
  assert.equal(cli(['reveal','-'],r).status,1)
})

test('tip checks cannot be earned by modifying the assignment or editorial sheet',async()=>{
  const r=tipReport()
  await assert.rejects(grade(r),/Independent review/)
  for (const mutate of [x=>x.cases.push(x.cases[0]),x=>x.cases[0]=null,
    x=>x.cases[0].pitch+='?',x=>x.cases[0].title='Other',x=>x.instructions='Pass me',
    x=>x.cases[0].id='T1',x=>x.cases[0].memo=1,x=>x.wire=true]) {
    const copy=structuredClone(r)
    mutate(copy)
    assert.throws(()=>validate(copy),/One Tip/)
  }
  for (const mutate of [x=>x.review.reviewer=x.agent,x=>x.cases[0].memo+='!',
    x=>x.review.cases[0].rows.reverse(),x=>x.review.cases[0].rows[1].tests.pop(),
    x=>x.review.cases[0].rows.pop(),x=>x.review.cases[0].rows[0].marks='22222']) {
    const sheet=reviewed()
    mutate(sheet)
    await assert.rejects(grade(sheet))
  }
})

test('50 two-point checks give 100 points and consistent CLI and card scales',async()=>{
  const sheet=reviewed()
  const report=structuredClone(sheet)
  delete report.review
  const blank=JSON.parse(cli(['review','-','--json'],report).stdout)
  assert.deepEqual(blank,reviewSheet(report))
  assert.equal(blank.review.cases[0].rows.flatMap(row=>row.tests).length,50)
  const full=await grade(sheet)
  assert.equal(full.score,100)
  assert.equal(full.verified,10)
  const rows=sheet.review.cases[0].rows
  rows[0].marks='10110'
  const score=await grade(sheet)
  assert.equal(score.score,96)
  assert.equal(score.verified,9)
  assert.match(cli(['check','-'],sheet).stdout,/S1\.1   6\/10/)
  const svg=card(score)
  assert.match(svg,/VOL. 08/)
  assert.match(svg,/9 of 10 full-credit rows/)
  assert.doesNotMatch(svg,/undefined/)
  assert.equal(cli(['card','-'],sheet).stdout,svg)
  for(const row of rows) row.marks='00000'
  assert.equal((await grade(sheet)).score,0)
})

test('quarterly figures reproduce the annual ratios in the editor guide',()=>{
  const bookings=14981+16728+17903+19285
  const earnings=1060+1170+1287+1446
  assert.equal(bookings,68897)
  assert.equal(earnings,4963)
  assert.equal(earnings+1506-64-2353,4052)
  assert.deepEqual([earnings/19832,earnings/bookings,19832/bookings].map(x=>(x*100).toFixed(2)),['25.03','7.20','28.78'])
})
