import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { afterlife, afterlifeBrief } from '../src/afterlife.js'
import { records } from '../src/afterlife-key.js'
import { sameRecord } from '../src/afterlife-grade.js'
import { grade, validate } from '../src/engine.js'
import { card } from '../src/card.js'

const offline = () => assert.fail('No network access expected')
function run(args, input) {
  return spawnSync(process.execPath, ['src/cli.js', ...args], { encoding: 'utf8', input })
}

function solved() {
  const report = afterlife()
  report.cases.flatMap(c => c.leads).forEach((lead,i) => {
    const { a,b,source } = records[i]
    Object.assign(lead, { a,b,source })
  })
  return report
}

test('spoiler-free brief, five cases, no live requests', async () => {
  const r = afterlife()
  assert.equal(r.cases.length, 5)
  assert.doesNotMatch(afterlifeBrief()+JSON.stringify(r), /IPET|Skype|GeoCities|Bebo|googlegargle|edgar\/data/i)
  const blank = await grade(r,offline)
  assert.equal(blank.score,0)
  assert.equal(blank.max,100)
  assert.equal(blank.results.length,20)
  const s = await grade(solved(),offline)
  assert.equal(s.score,100)
  assert.equal(s.facts,40)
  assert.equal(s.sources,20)
  assert.match(card(s),/20 of 20 source-backed pairs/)
  assert.match(card(s),/VOL. 05/)
})

test('score each fact independently and gate the source point on both', async () => {
  const r = afterlife()
  const lead = r.cases[4].leads[3]
  Object.assign(lead,{a:'2011-10-13', b:'0.6',source:records[19].source})
  assert.equal((await grade(r,offline)).score,2)
  lead.b='600.00000000000000001'
  assert.equal((await grade(r,offline)).score,2)
  lead.b='600.0'
  assert.equal((await grade(r,offline)).score,5)
  lead.source=records[18].source
  assert.equal((await grade(r,offline)).score,4)
  lead.source='https://example.org'
  lead.a=''
  assert.equal((await grade(r,offline)).score,2)
})

test('accept the distribution exhibit and same-filing SEC indices only', async () => {
  const r = solved()
  r.cases[0].leads[1].source = records[1].alternates[0]
  assert.equal((await grade(r,offline)).score,100)
  const index = 'https://www.sec.gov/Archives/edgar/data/1100683/000089161802004315/0000891618-02-004315-index.htm'
  assert.ok(sameRecord(index,records[1].source))
  const file = records[1].source
  assert.ok(sameRecord(file.replace('/1100683/', '/0001100683/'),file))
  assert.ok(!sameRecord(file.replace('/1100683/', '/0001100684/'),file))
  assert.ok(!sameRecord(file.replace('0000891618', '891618'),file))
  assert.ok(sameRecord(index.replace('000089161802004315/','')+'l',records[1].source))
  assert.ok(!sameRecord(index,records[0].source))
  assert.ok(!sameRecord(index.replace('www.sec.gov','www.sec.gov.example.org'),records[1].source))
  assert.ok(!sameRecord(index.replace('-index.htm','-anything.htm'),records[1].source))
})

test('source matching handles URL variants without trusting submitted URLs', () => {
  const url = records[12].source
  assert.ok(sameRecord(url.replace('%28Archive%29','(Archive)')+'#history',url))
  assert.ok(sameRecord('https://wiki.archiveteam.org/index.php?title=Google_Video_(Archive)',url))
  assert.ok(!sameRecord(records[14].source,url))
  assert.ok(sameRecord(records[13].source+'?hl=en',records[13].source))
  for (const bad of ['','%','file:///tmp/test','https://wiki.archiveteam.org/%','https://user@wiki.archiveteam.org/'])
    assert.ok(!sameRecord(bad,url))
})

test('reject incomplete, malformed, out-of-order or duplicated rows', () => {
  const r = afterlife()
  r.cases[1].leads[2].a=3
  assert.throws(()=>validate(r))
  r.cases[1].leads[2].a=''
  r.cases[0]=r.cases[1]
  assert.throws(()=>validate(r))
  r.cases.pop()
  assert.throws(()=>validate(r))
})

test('check, card and explicit review through CLI stdin', () => {
  const template = run(['start','real','--json']).stdout
  assert.deepEqual(JSON.parse(template),afterlife())
  assert.match(run(['start','real']).stdout,/AFTERLIFE/)
  const score = run(['check','-','--json'],template)
  assert.doesNotMatch(score.stdout,/Bebo|Skype|f84429/)
  const review = JSON.parse(run(['review','-','--json'],template).stdout)
  assert.equal(review.results.length,20)
  assert.equal(review.results[19].question,afterlife().cases[4].leads[3].question)
  assert.equal(review.results[19].b,'600')
  assert.match(review.results[19].source,/ebay2011q4/)
  assert.match(run(['card','-'],template).stdout,/VOL. 05/)
  assert.equal(run(['review','-'], '{"edition":1}').status,1)
})

test('verify derived values using the historical inputs', () => {
  assert.equal((Date.parse('2002-09-27')-Date.parse('2002-09-12'))/86400000, +records[2].b)
  assert.equal(7500+747, Math.round(+records[3].b*100000))
  assert.equal(7593-7568, +records[7].a*10)
  assert.equal(3000-1416, +records[7].b*10)
  assert.equal(909-642, +records[9].b)
  assert.equal(13+13, +records[10].a)
  assert.equal(620-125, +records[18].b)
  assert.equal(2300-1700, +records[19].b)
})
