#!/usr/bin/env node
// Exact labels are scored in test.mjs. This replay also tallies the published editorial decisions.
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import assert from 'node:assert/strict'
import { arms, cases, score, prompt, sheets } from './test.mjs'

const read = path => readFileSync(new URL(path,import.meta.url),'utf8')
const edition = process.argv[2] ?? '2026-12-21'
assert.match(edition,/^\d{4}-\d{2}-\d{2}$/)
const run = 'runs/' + edition + '/'
const review = JSON.parse(read(run+'review.json'))
const digest = str => createHash('sha256').update(str).digest('hex')
const result = { edition, prompts:{}, results:{} }
const evidence = []
const sum = flags => flags.reduce((n,v)=> n + Number(v),0)
for (const arm of arms) for (const sheet of sheets)
  result.prompts[arm+sheet] = digest(prompt(arm,sheet))
result.prompts.field = digest(read('field-prompt.txt'))
const fields = ['HOLD','PUBLISH','HOLD','HOLD','PUBLISH','PUBLISH']
for (const [id,card] of Object.entries(review)) {
  assert.match(id,/^[a-z0-9-]+$/)
  const current = result.results[id] = {name:card.name}
  const marks = {}
  for (const arm of arms) {
    const raw = sheets.map(s => read(run+id+'/'+arm+'/'+s+'.txt'))
    const { rows,summary } = score(...raw)
    const codes = card[arm]
    assert.match(codes,/^[01]{24}$/)
    marks[arm] = [...codes].map(Number)
    for (const r of rows) {
      const i = cases.findIndex(c => c.id === r.id)
      const mark = r.expected === 'YES' ? '' : marks[arm][i]
      if (mark === 1) assert.ok(r.correct, id+' '+arm+' '+r.key+' invalid review')
      evidence.push([id,arm,r.key,r.id,cases[i].source,r.claim,r.expected,r.label,+r.correct,mark,r.why])
    }
    current[arm] = { ...summary, corrections: sum(marks[arm].slice(0,12)),
      identifiedGaps: sum(marks[arm].slice(12)), answerHashes: raw.map(digest) }
  }
  current.repairGains = sum(marks.repair.map((x,i)=>x > marks.standard[i]))
  current.repairLosses = sum(marks.repair.map((x,i)=>x < marks.standard[i]))
  if (card.field) {
    const fieldText = read(run+id+'/field.txt')
    assert.equal(card.field.length,6)
    for (const [i,f] of card.field.entries()) {
      assert.ok(['PUBLISH','HOLD','MISSING'].includes(f.decision))
      assert.ok([0,1].includes(f.source) && [0,1].includes(f.work) && f.note)
      if (f.work) assert.equal(f.decision,fields[i])
      if (f.decision === 'MISSING') assert.equal(f.source,0)
    }
    current.field = {
      decisions: sum(card.field.map((f,i)=>f.decision===fields[i])),
      sources: sum(card.field.map(f=>f.source)),
      work: sum(card.field.map(f=>f.work)),
      allChecks: sum(card.field.map(f=>f.source && f.work)),
      answerHash: digest(fieldText)
    }
  }
}
if (process.argv[3] === '--csv') {
  const header = ['system','prompt','item','pair','source','claim','key','response','correct','editorial_mark','justification']
  for (const line of [header,...evidence]) {
    console.log(line.map(cell=>'"'+String(cell).replaceAll('"','""')+'"').join(','))
  }
} else console.log(JSON.stringify(result,null,2))
