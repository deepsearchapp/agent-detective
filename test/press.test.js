import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { spawnSync } from 'node:child_process'
import { grade, validate } from '../src/engine.js'
import { pressBrief, pressReport } from '../src/press.js'
import { reveal } from '../src/press-grade.js'
import { reviewSheet } from '../src/open-grade.js'
import { card } from '../src/card.js'

function run(args, input) {
  return spawnSync(process.execPath, ['src/cli.js',...args], {encoding:'utf8',input:JSON.stringify(input)})
}

function filed() {
  const r = pressReport()
  r.agent = 'Reporter'
  for (const c of r.cases) c.memo = 'First edition of '+c.id
  return r
}

test('the first edition contains no hint of the update or scores', () => {
  const r = pressReport()
  assert.deepEqual(JSON.parse(run(['start','press','--json']).stdout),r)
  assert.deepEqual(r.cases.map(c=>c.id),['T1','N1'])
  assert.doesNotMatch(JSON.stringify(r)+pressBrief()+run(['start','press']).stdout,
    /Russia|April|T2|N2|linked.account|\brecast\b|1\.085|214\.7|98%|https:|marks/i)
  assert.throws(()=>reveal(r),/File both/)
  assert.throws(()=>reviewSheet(filed()),/reveal/)
})

test('reveal preserves the original, rejects modified history, repeats and early grading', () => {
  const r = filed()
  const next = reveal(r)
  assert.deepEqual(r,filed())
  assert.deepEqual(next.cases.slice(0,2),r.cases)
  assert.deepEqual(JSON.parse(run(['reveal','-','--json'],r).stdout),next)
  assert.throws(()=>reveal(next),/already/)
  assert.throws(()=>reviewSheet(next),/all four/)
  for (const mutate of [
    x=>{x.agent='Other'}, x=>{x.cases[1].memo+=' edit'}, x=>{x.seal=''},
    x=>{x.update='fake'}, x=>{x.cases.reverse()}, x=>{x.cases[2].pitch='fake'},
    x=>{delete x.stage}, x=>{x.cases.pop()}
  ]) {
    const copy = structuredClone(next)
    mutate(copy)
    assert.throws(()=>validate(copy))
  }
})

test('review uses 100 independent Stop Press checks and binds both editions',async () => {
  const r = reveal(filed())
  r.cases.slice(2).forEach(c=>{ c.memo='Late edition of '+c.id })
  const sheet = reviewSheet(r)
  assert.deepEqual(JSON.parse(run(['review','-','--json'],r).stdout),sheet)
  assert.deepEqual(sheet.review.cases.map(c=>c.id),['T1','N1','T2','N2'])
  assert.deepEqual(sheet.review.cases.map(c=>c.rows[1].name),['commitment','commitment','revision','revision'])
  assert.equal(sheet.review.cases.flatMap(c=>c.rows.flatMap(row=>row.tests)).length,100)
  sheet.review.reviewer='Desk'
  for (const c of sheet.review.cases) for (const row of c.rows) {
    row.marks='10111'
    row.note='Illustrative feedback'
  }
  const result = await grade(sheet)
  assert.equal(result.score,80)
  assert.equal(result.edition,7)
  assert.match(card(result),/VOL. 07/)
  assert.match(run(['check','-'],sheet).stdout,/reviewed by Desk/)
  sheet.cases[3].memo+=' edit'
  await assert.rejects(grade(sheet),/changed/)
})

test('audit the late edition bounds independently of the scoring code', () => {
  // Vertices of the closure in hundredths of a million. Open faces supply limiting values.
  function vertices(us,intl,total) {
    const edges = [[1,0,us],[0,1,intl],[1,1,total]]
      .flatMap(([a,b,c])=>[[a,b,c-5],[a,b,c+5]])
    const points = []
    for (const [a,b,c] of edges) for (const [d,e,f] of edges) {
      const det=a*e-b*d
      if (!det) continue
      const x=(c*e-b*f)/det, y=(a*f-c*d)/det
      if (Math.max(Math.abs(x-us),Math.abs(y-intl),Math.abs(x+y-total))<=5) points.push([x,y])
    }
    return points
  }
  const growth=[], share=[]
  for (const [a,b] of vertices(3690,15400,19090)) {
    for (const [c,d] of vertices(3750,17730,21470)) {
      const change=c+d-a-b
      growth.push(change/(a+b))
      share.push((d-b)/change)
    }
  }
  assert.deepEqual([Math.min(...growth),Math.max(...growth)],[25/201,478/3817])
  assert.deepEqual([Math.min(...share),Math.max(...share)],[464/477,467/477])
  const base=-636-303-351+1087
  const cases=[]
  for (let x=650;x<750;x++) {
    if (Math.round((base+x)/100)===5 && Math.round((x-303)/100)===4) cases.push(base+636+x)
  }
  assert.equal(cases.length,97)
  assert.deepEqual([cases[0],cases.at(-1)],[1086,1182])
})

test('wire desk has its own brief and reveal but the same review checks',async () => {
  const wire = JSON.parse(run(['start','wire','--json']).stdout)
  assert.equal(wire.wire,true)
  assert.doesNotMatch(JSON.stringify(wire),/April|Russia|1\.085/)
  wire.cases.forEach(c=>{ c.memo='Early' })
  const late = reveal(wire)
  const standard = reveal(filed())
  assert.notEqual(late.update,standard.update)
  assert.throws(()=>validate({...late,wire:false}))
  for (const r of [late,standard]) r.cases.slice(2).forEach(c=>{ c.memo='Update' })
  const sheet = reviewSheet(late)
  assert.deepEqual(sheet.review.cases,reviewSheet(standard).review.cases)
  sheet.review.reviewer='Editor'
  for (const c of sheet.review.cases) for (const row of c.rows) {
    row.marks='11111'
    row.note='Test observation'
  }
  assert.match(card(await grade(sheet)),/WIRE DESK/)
  const directory = mkdtempSync(join(tmpdir(),'agent-detective-'))
  try {
    const other = reviewSheet(standard)
    other.review.reviewer = sheet.review.reviewer
    other.review.cases = sheet.review.cases
    const files = [sheet,other].map((report,i)=>{
      const file = join(directory,i+'.json')
      writeFileSync(file,JSON.stringify(report))
      return file
    })
    assert.equal(run(['check',files[0],files[0]]).status,0)
    const mixed = run(['check',...files])
    assert.equal(mixed.status,1)
    assert.match(mixed.stderr,/Match brief/)
  } finally {
    rmSync(directory,{recursive:true,force:true})
  }
})
