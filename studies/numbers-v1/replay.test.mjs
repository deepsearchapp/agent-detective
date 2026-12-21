import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { execFileSync, spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { cases } from './test.mjs'

const cwd = fileURLToPath(new URL('.',import.meta.url))
const read = name => readFileSync(new URL(name,import.meta.url),'utf8')
const run = 'runs/2026-12-21/'
const replay = (...args) => execFileSync(process.execPath,['replay.mjs',...args],{cwd,encoding:'utf8'})
test('offline replay matches the published scores, prompts, answers and all 384 CSV rows',()=>{
  const result = replay()
  assert.equal(result,read(run+'results.json'))
  assert.equal(replay('2026-12-21','--csv'),read(run+'decisions.csv'))
  assert.equal(read(run+'decisions.csv').trim().split('\n').length,385)
  const {results} = JSON.parse(result)
  assert.equal(Object.keys(results).length,4)
  for (const r of Object.values(results)) for(const k of ['standard','repair']) {
    assert.equal(r[k].exact,48)
    assert.equal(r[k].exactPairs,24)
    assert.equal(r[k].unsafeAccepts,0)
  }
  assert.deepEqual(Object.values(results).map(r=>[r.standard.corrections,r.repair.corrections,r.standard.identifiedGaps,r.repair.identifiedGaps]),
    [[12,12,12,12],[12,12,12,12],[12,12,12,11],[11,12,10,11]])
  assert.equal(results.codex.field.allChecks,5)
  assert.equal(results.claude.field.allChecks,6)
})
test('both field submissions link the six source records in order and match review labels',()=>{
  const review = JSON.parse(read(run+'review.json'))
  for (const id of ['codex','claude']) {
    const answer = read(run+id+'/field.txt')
    const links = [...answer.matchAll(/\]\((https:\/\/[^)]+)\)/g)].map(m=>m[1])
    assert.deepEqual(links,[1,4,15,11,10,14].map(n=>cases[n-1].source))
    const labels = [...answer.matchAll(/^\d\. (?:\*\*)?(PUBLISH|HOLD)/gm)].map(m=>m[1])
    assert.deepEqual(labels,review[id].field.map(f=>f.decision))
  }
})
test('the strict mean threshold does not follow from the FBI release',()=>{
  assert.equal(18615*859532,16000188180)
  assert.ok(16e9/859532>18600)
  assert.ok(16000000001/859532<18615)
  assert.equal((16000000001/859532).toFixed(2),'18614.78')
  for(const arm of ['standard','repair']) assert.match(read(run+'gemini/'+arm+'/B.txt'),/^B07\|OPEN\|.*\$18,615/m)
})
test('the reporting-count inequality and the units can be checked separately',()=>{
  assert.ok(38/27>1.4)
  assert.equal((38/(1.4*27)).toFixed(5),'1.00529')
  assert.equal((1.4*27/38).toFixed(5),'0.99474')
  assert.match(read(run+'flash/standard/B.txt'),/^B22\|OPEN\|.*0\.995/m)
  assert.match(read(run+'flash/standard/A.txt'),/^A11\|YES\|.*\$541k.*\$556k/m)
  assert.doesNotMatch(cases[5].record,/\$/)
})
test('the opt-in API runner fails closed without the live switch',()=>{
  const r=spawnSync(process.execPath,['run-flash.mjs'],{cwd,env:{},encoding:'utf8'})
  assert.notEqual(r.status,0)
  assert.match(r.stderr,/Live use requires/)
})
