import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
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

test('both public briefs leave source discovery to the player', () => {
  const hints = /https?:|\b(?:SEC|EDGAR|10-K|10-Q|8-K|exhibit|filings?|blog|YouTube|Archive Team|Jason Scott|Richard Vijgen|Library of Congress|Signal|press release)\b/i
  for (const args of [['start','real'],['start','real','--json']]) {
    const output = run(args)
    assert.equal(output.status,0)
    assert.doesNotMatch(output.stdout,hints)
  }
  assert.equal(afterlife().sourceHints,false)
})

test('keep earlier guided scores separate from first attempts without hints', async t => {
  const guided = solved()
  delete guided.sourceHints
  const legacy = await grade(guided,offline)
  assert.equal(legacy.score,100)
  assert.equal(legacy.sourceHints,true)
  assert.match(card(legacy),/GUIDED/)
  assert.match(card(await grade(solved(),offline)),/NO SOURCE HINTS/)
  const dir = mkdtempSync(join(tmpdir(),'afterlife-'))
  t.after(()=>rmSync(dir,{recursive:true,force:true}))
  const oldFile = join(dir,'old.json')
  const newFile = join(dir,'new.json')
  writeFileSync(oldFile,JSON.stringify(guided))
  writeFileSync(newFile,JSON.stringify(solved()))
  assert.equal(run(['check',newFile,newFile]).status,0)
  const mixed = run(['check',oldFile,newFile])
  assert.equal(mixed.status,1)
  assert.match(mixed.stderr,/source hints/)
  assert.throws(()=>validate({...guided,sourceHints:'false'}),/boolean/)
})

test('credit alternative records only for the supported pair without hints', async () => {
  const report = solved()
  const leads = report.cases.flatMap(c => c.leads)
  for (const [i,record] of records.entries()) {
    for (const source of record.additionalSources ?? []) {
      leads[i].source = source
      assert.equal((await grade(report,offline)).score,100)
      const legacy = await grade({...report,sourceHints:true},offline)
      assert.equal(legacy.results[i].points,4)
    }
  }
  leads[11].b = 'The Deleted City'
  assert.equal((await grade(report,offline)).score,100)
  leads[11].source = records[11].titleSource
  assert.equal((await grade(report,offline)).results[11].points,4)
  leads[9].source = records[8].additionalSources[0]
  assert.equal((await grade(report,offline)).results[9].points,4)
})

test('honor the documented precision of the cited record without a general rounding tolerance', async () => {
  const report = solved()
  const row = report.cases[1].leads[0]
  Object.assign(row,records[4].rounded)
  assert.equal((await grade(report,offline)).score,100)
  assert.equal((await grade({...report,sourceHints:true},offline)).results[4].points,0)
  row.b = '7.8'
  assert.equal((await grade(report,offline)).results[4].points,4)
  row.b = '8'
  row.source = records[4].source
  assert.equal((await grade(report,offline)).results[4].points,0)
  row.source = 'https://example.org'
  assert.equal((await grade(report,offline)).results[4].points,0)
})

test('distinguish the announced shutdown from the observed cutoff', async () => {
  const report = solved()
  const row = report.cases[2].leads[0]
  row.a = '2009-10-27'
  assert.equal((await grade(report,offline)).results[8].points,2)
  row.source = records[8].observed.source
  assert.equal((await grade(report,offline)).results[8].points,5)
  row.a = '2009-10-26'
  assert.equal((await grade(report,offline)).results[8].points,5)
  row.a = '2009-10-28'
  assert.equal((await grade(report,offline)).results[8].points,2)
})

test('a listed document counts at its other addresses', async () => {
  const filing = records[0].source
  const folder = filing.slice(0,filing.lastIndexOf('/'))
  const text = '0000891618-02-003872.txt'
  const page = records[9].source
  const wiki = records[14].source
  const same = [
    [folder+'/'+text, filing], [folder.replace('/000089161802003872','/')+text, filing], [folder+'/', filing],
    [filing.toLowerCase(), filing], [page.replace('https://','https://www.'), page],
    ['https://web.archive.org/web/20101101000000/http://ascii.textfiles.com/archives/2757', page],
    ['https://web.archive.org/web/2010id_/ascii.textfiles.com:80/archives/2757/', page],
    ['http://www.archiveteam.org/index.php?title=Google_Video', wiki],
    ['https://web.archive.org/web/2011/http://archiveteam.org/index.php?title=Google_Video', wiki]
  ]
  for (const [cited,listed] of same) assert.ok(sameRecord(cited,listed),cited)
  const other = [
    [folder+'/'+text.replace('3872','3873'), filing], [folder.replace('3872','3873')+'/', filing],
    [folder+'/'+text+'.zip', filing], ['https://example.org'+new URL(folder).pathname+'/'+text, filing],
    ['https://web.archive.org/web/2010/http://ascii.textfiles.com/archives/2720', page],
    ['https://web.archive.org/web/2010/', page], ['https://example.org/web/2010/'+page, page],
    ['http://www.archiveteam.org/index.php?title=Google_Groups', wiki]
  ]
  for (const [cited,listed] of other) assert.ok(!sameRecord(cited,listed),cited)
})

test('names and dates count however they are typed', async () => {
  const report = solved()
  const leads = report.cases.flatMap(c => c.leads)
  for (const [i,field,typed] of [
    [8,'b','ArchiveTeam'], [8,'b','The Archive Team'], [8,'b','the “Archive Team”'],
    [13,'b','“Upload Videos to YouTube”'], [14,'a','`googlegargle`'], [15,'a','2012‑08‑20']
  ]) {
    const key = leads[i][field]
    leads[i][field] = typed
    assert.equal((await grade(report,offline)).results[i].points,5,typed)
    leads[i][field] = key
  }
  for (const typed of ['Internet Archive','Archive Teams','Team Archive','The']) {
    leads[8].b = typed
    assert.equal((await grade(report,offline)).results[8].points,2,typed)
  }
  leads[2].a = '34 741 080'
  assert.equal((await grade(report,offline)).results[2].points,2)
})

test('an article that dates the shutdown to October 27 supports that date only', async () => {
  const report = solved()
  const row = report.cases[2].leads[0]
  const [article] = records[8].observed.additionalSources
  Object.assign(row,{a:'2009-10-27',b:'ArchiveTeam',source:article})
  assert.equal((await grade(report,offline)).results[8].points,5)
  assert.equal((await grade({...report,sourceHints:true},offline)).results[8].points,2)
  row.a = '2009-10-26'
  assert.equal((await grade(report,offline)).results[8].points,4)
})

test('review shows every link the grader accepts', () => {
  const shown = run(['review','-'],JSON.stringify(afterlife())).stdout
  for (const link of JSON.stringify(records).match(/https?:[^"]+/g)) assert.ok(shown.includes(link),link)
})

test('check prints an unlisted link when both answers are right', () => {
  const report = solved()
  const row = report.cases[0].leads[0]
  row.source = 'https://example.org/pets\u001b[2J'
  const shown = /R1\.1   4\/5   check source   https:\/\/example\.org\/pets%1B\[2J/
  assert.match(run(['check','-'],JSON.stringify(report)).stdout,shown)
  assert.equal(JSON.parse(run(['check','-','--json'],JSON.stringify(report)).stdout).results[0].unlisted,'https://example.org/pets%1B[2J')
  row.a = '2001-01-17'
  assert.doesNotMatch(run(['check','-'],JSON.stringify(report)).stdout,/example\.org/)
  Object.assign(row,{a:records[0].a,source:'my notes'})
  assert.match(run(['check','-'],JSON.stringify(report)).stdout,/R1\.1   4\/5   check source\n/)
})
