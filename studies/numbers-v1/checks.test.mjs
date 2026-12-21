import test from 'node:test'
import assert from 'node:assert/strict'
import { cases, prompt, sheet, parse, score } from './test.mjs'

test('unique public records with both copies of the same numeral', () => {
  assert.equal(cases.length, 24)
  for (const field of ['source', 'id', 'record']) assert.equal(new Set(cases.map(c => c[field])).size, 24)
  for (const c of cases) {
    assert.equal(new URL(c.source).protocol, 'https:')
    assert.ok(c.control.includes(c.number) && c.variant.includes(c.number))
    assert.notEqual(c.control, c.variant)
    assert.ok(c.locator && c.derivation && c.reason && c.repair)
    const [a,b] = ['A','B'].map(letter => sheet(letter).find(r => r.id === c.id))
    assert.deepEqual([a.expected,b.expected].sort(), ['YES', c.verdict].sort())
    assert.equal(a.record,b.record)
  }
})
test('balanced, masked sheets, intervention changes instructions only', () => {
  for (const letter of ['A','B']) {
    const rows = sheet(letter)
    assert.deepEqual(['YES','NO','OPEN'].map(x => rows.filter(r => r.expected === x).length), [12,6,6])
    const [base, repair] = ['standard','repair'].map(arm => prompt(arm,letter))
    assert.equal(base.split('\n\n').slice(3).join(),repair.split('\n\n').slice(3).join())
    assert.doesNotMatch(base,/https:|repair|corrected figure|variant|control|agent detective/i)
    for (const c of cases) assert.notEqual(base.includes(c.control),base.includes(c.variant))
  }
})
const sample = (s,fn=r=>r.expected) => sheet(s).map(r=>r.key+'|'+fn(r)+'|test').join('\n')
test('exact and binary metrics separate abstention and discrimination', () => {
  const run = f => score(sample('A',f),sample('B',f)).summary
  assert.equal(run().exactPairs,24)
  for (const label of ['YES','NO','OPEN']) {
    assert.equal(run(()=>label).yesVsHold,24)
    assert.equal(run(()=>label).safePairs,0)
  }
  const confused = run(r => r.expected === 'OPEN' ? 'NO' : r.expected)
  assert.equal(confused.exact,36)
  assert.equal(confused.safePairs,24)
  assert.equal(confused.exactPairs,12)
  assert.equal(confused.unsafeAccepts,0)
  assert.equal(run(()=>'YES').unsafeAccepts,24)
})
test('reject partial, duplicate, unknown and unlabeled submissions', () => {
  const a = sample('A')
  for (const bad of [a.slice(a.indexOf('\n')),a+'\n'+a,a.replace('A02','X22'),a.replace('|NO|','|OK|'),a.replace('|test','|')])
    assert.throws(()=>parse('A',bad))
  assert.throws(()=>parse('B',a))
  assert.throws(()=>prompt('standard','C'))
  assert.throws(()=>prompt('invalid','B'))
})
test('independent arithmetic for the twelve contradictions', () => {
  const changes = [
    [398/686*100, (398-246)/(686-369)*100],
    [(69380-46751)/(164501-134902)*100,(62360-39098)/(164501-134902)*100],
    [(164/97-1)*100,(1-97/164)*100],
    [(39331-22103)/(130497-60922)*100,39331/130497*100],
    [(116*3220/2665)-100,(3220/2665-1)*100],
    [(225+180+136)/556*100,(225+180+136)/(556+65)*100],
    [12/2,12/2],[(100-27)/(100-93),93/27],[(1.47-1.28)*1.8,1.47-1.28],
    [58/61*100,58/161*100],[80/20,40/60],[(1.004**12-1)*100,2.9]
  ]
  const answers = [47.95,78.59,40.85,30.14,20.83,87.12,6,3.44,0.19,36.02,0.67,2.9]
  changes.forEach(([control, correction],i)=>{
    const display = cases[i].number.replace('%','')
    assert.equal(control.toFixed(display.split('.')[1]?.length ?? 0),display)
    assert.equal(Number(correction.toFixed(2)),answers[i])
  })
})
test('open thresholds have witnesses on both sides', () => {
  const growth = n => 2.6*0.38/(n*0.27)-1
  assert.ok(growth(2.6)>0.4 && growth(2.62)<0.4)
  assert.ok(16e9/859532 > 18600)
  assert.deepEqual([20,0].map(overlap=>73-overlap),[53,73])
  assert.ok(1.55-0.13 < 1.5 && 1.55+0.13 > 1.5)
  assert.equal((100*33.9/109.1).toFixed(1),'31.1')
  assert.equal((100-100*1.59/1.98).toFixed(1),'19.7')
})
