import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
// Independent reconstruction from the public record strings. Contains spoilers.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { archive, dossier } from '../src/ghost.js'
import { grade, brief, validate } from '../src/engine.js'
import { card } from '../src/card.js'

const [A,B,C,D,E] = archive.map(c => c.records)

function cameras() {
  const builds = A[2].split(' | ').map(s => {
    const [start, id, owner, ttl] = s.split(' ')
    return { start: +start, id, owner, ttl: +ttl }
  })
  const visits = A.slice(-3).flatMap((line, i) =>
    line.split(': ')[1].split(', ').map(pair => {
      const [id, tick] = pair.split(' ')
      return { id, time: (tick - [41,-17,13][i]) / (2+i) }
    })).sort((a,b) => a.time-b.time)
  assert.equal(new Set(visits.map(v => v.time)).size, 39)
  function replay(inherit) {
    const cache = {}
    return visits.map(({id,time}) => {
      const current = builds.findLast(b => b.start <= time)
      const camera = id[0]
      let miss = false
      if (!(cache[camera]?.until > time)) {
        if (!(cache.relay?.until > time)) {
          miss = true
          cache.relay = { ...current, until: time + current.ttl }
        }
        cache[camera] = { ...cache.relay, until: inherit ? cache.relay.until : time + cache.relay.ttl }
      }
      const served = cache[camera]
      return { id, miss, build: served.id, age: time - served.start, wrong: served.owner !== current.owner }
    })
  }
  const rows = replay(false)
  const oldest = rows.toSorted((a,b) => b.age-a.age)[0]
  const ids = list => list.map(v => v.id).join(',')
  const count = list => [list.length, ids(list)]
  return [
    [ids(builds.filter(b => !rows.some(r => r.build === b.id))), ids(rows.filter(r => r.miss))],
    [oldest.age, oldest.id], count(rows.filter(r => r.wrong)),
    count(replay(true).filter((r,i) => r.build !== rows[i].build))
  ]
}

function ledger() {
  const credits = Array.from({length:300}, (_, i) => i+1)
  const w = {A:credits.slice(0,90), B:credits.slice(90,168), C:credits.slice(168,240), D:credits.slice(240), E:[], P:[]}
  const routes = credits.map(() => [])
  const ever = new Set(), history = []
  for (const line of B.slice(2,5).join(' | ').split(' | ')) {
    const [, index, from, to, count, reverse] = line.match(/^(\d+) (.)(.)(\d+)(!?)$/)
    assert.ok(w[from].length >= +count)
    for (let j=0; j<count; j++) {
      const serial = reverse ? w[from].pop() : w[from].shift()
      w[to].push(serial)
      routes[serial-1].push(+index)
    }
    const restricted = w.P.filter(n => n<=90)
    restricted.forEach(n => ever.add(n))
    history.push(restricted)
  }
  function spans(list) {
    const nums = [...list].sort((a,b) => a-b)
    const ranges = []
    for (let i=0; i<nums.length; i++) {
      const first = nums[i]
      while (nums[i+1] === nums[i]+1) i++
      ranges.push(first === nums[i] ? first : first+'-'+nums[i])
    }
    return [nums.length,ranges.join(',')]
  }
  const peak = Math.max(...history.map(h => h.length))
  const most = Math.max(...routes.slice(0,90).map(r => r.length))
  const at = routes.findIndex(r => r.length === most)
  return [spans(ever), spans(history.at(-1)), [history.findIndex(h => h.length===peak)+1,peak], [at+1,routes[at].join(',')]]
}

function* permutations(s,prefix='') {
  if (!s) yield prefix
  for (const c of s) yield* permutations(s.replace(c,''),prefix+c)
}

function masks() {
  const handles = 'ABCDEFG', fees = [0,13,17,19,23,29,31,37]
  const receipts = C[2].split(' | ').map(row => row.split(' '))
  const candidates = [...permutations('1234567')].map(p => {
    const totals = receipts.map(([,letters]) => [...letters].reduce((s,c) => s+fees[p[handles.indexOf(c)]],0))
    return {p, totals, errors: totals.flatMap((v,i) => v===+receipts[i][2] ? [] : [i])}
  })
  const fits = candidates.filter(c => c.errors.length===1)
  assert.equal(fits.length,1)
  const [{p, totals, errors:[bad]}] = fits
  const count = subset => candidates.filter(c => subset.every(i => !c.errors.includes(i))).length
  const subsets = Array.from({length:256},(_,mask) => receipts.flatMap((_,i) => mask & (1<<i) ? [i] : []))
    .filter(s => !s.includes(bad) && count(s)===1).sort((a,b) => a.length-b.length || a.join('').localeCompare(b.join('')))
  const inverse = [...'1234567'].map(k => handles[p.indexOf(k)]).join('')
  return [['R'+(bad+1),totals[bad]], [inverse[6],inverse[5]], [p,inverse],
    [subsets.filter(s => s.length===subsets[0].length).map(s => s.map(i => i+1).join('')).join(','),count(subsets[0].slice(0,2))]]
}

function echoes() {
  const names = [...'ABCDEFGH']
  const events = D.slice(2,5).join(' | ').split(' | ')
  function replay(skip) {
    const outlets = Object.fromEntries(names.map((k,i) => [k,1<<i]))
    for (const event of events) {
      const [n,[x,op,...sources]] = event.split(' ')
      if (+n===skip) continue
      const union = sources.reduce((mask,y) => mask | outlets[y],0)
      const prev = outlets[x]
      outlets[x] = ({'!':1<<names.indexOf(x), '=':union, '+':prev|union, '-':prev&~union, '^':prev^union})[op]
    }
    return outlets
  }
  const letters = mask => names.filter((_,i) => mask & (1<<i)).join('')
  const end = replay(0), alt = replay(5)
  const pairs = names.flatMap(a => names.filter(b=>a<b).map(b=>[a+b,letters(end[a]&end[b])]))
  const count = list => [list.length,list.join('') || 'NONE']
  return [
    count(names.filter(c=>names.filter(x=>letters(end[x]).includes(c)).length===4)),
    pairs.sort((a,b)=>b[1].length-a[1].length)[0],
    count(names.filter(c=>end[c]!==alt[c])),
    events.map((_,i)=>[i+1,Object.values(replay(i+1)).map(letters).join('').length]).sort((a,b)=>a[1]-b[1])[0]
  ]
}

function buyers() {
  const matrix = E.slice(1,3).join(' | ').split(' | ').map(row => row.split(' ').slice(1).map(Number))
  const feasible = [...permutations('12345678')].map(p => {
    const costs = [...p].map((buyer,i)=>matrix[i][buyer-1])
    return {p,total:costs.reduce((a,b)=>a+b),max:Math.max(...costs)}
  }).filter(r=>Number.isFinite(r.total)).sort((a,b)=>a.total-b.total || a.max-b.max || a.p-b.p)
  const [first,second] = feasible
  const bans = [...first.p].map((c,i)=>[i,feasible.find(r=>r.p[i]!==c)]).sort((a,b)=>b[1].total-a[1].total)
  const min = Math.min(...feasible.map(r=>r.max))
  const best = feasible.filter(r=>r.max===min)
  return [[first.p,first.total],[second.p,second.total],['ABCDEFGH'[bans[0][0]],bans[0][1].p],[best[0].p,best.length]]
}

test('reconstruct all 40 fields from the public archive offline', async () => {
  const report = dossier()
  const solutions = [cameras(),ledger(),masks(),echoes(),buyers()]
  report.cases.forEach((c,i) => c.leads.forEach((row,j) => {
    ;[row.answer,row.evidence] = solutions[i][j].map(String)
  }))
  const result = await grade(report, () => assert.fail('network'))
  assert.deepEqual(result.results.filter(r=>r.points!==5),[])
  assert.equal(result.score,100)
  assert.match(card(result),/20 of 20 leads solved/)
})

test('partial credit, shape checks, CLI transport and field boundaries', async () => {
  const report = dossier()
  report.cases[0].leads[1].answer = '283'
  report.cases[1].leads[3].evidence = '01, 13, 14, 22, 30'
  assert.equal((await grade(report)).score,5)
  const out = spawnSync(process.execPath,['src/cli.js','start','ghost','--json'],{encoding:'utf8'})
  assert.deepEqual(JSON.parse(out.stdout),dossier())
  report.cases.reverse()
  assert.throws(()=>validate(report))
})

test('ranges count with any kind of dash', async () => {
  const report = dossier()
  for (const typed of ['1-16,24-43,75-90','1–16, 24—43, 75‑90']) {
    report.cases[1].leads[0].evidence = typed
    assert.equal((await grade(report)).score,2,typed)
  }
})

test('cold trails are distinct from the RFC starter edition', async () => {
  const report = brief('cold')
  assert.equal(report.cases.length,10)
  assert.equal(report.edition,3)
  assert.equal((await grade(report)).max,100)
  assert.match(card(await grade(report)),/VOL. 03/)
  const single = brief('T4')
  assert.equal(single.cases.length,1)
  single.edition=1
  assert.throws(()=>validate(single))
})

test('unaided scores are labelled and cannot be compared to code-assisted runs', async () => {
  const report = dossier(true)
  assert.match(report.instructions, /Do not use any tools/)
  assert.match(card(await grade(report)), /UNAIDED/)
  assert.notEqual(dossier().instructions, report.instructions)
})

test('expert findings are graded offline and require complete case IDs', async () => {
  const { directory } = await import('../src/directory.js')
  const report = directory()
  report.cases[0].leads[0].answer = '2, 13, 69, 86, 133'
  assert.equal((await grade(report)).score,5)
  report.cases[0].leads[0].answer = '2, 13, 69, 86'
  assert.equal((await grade(report)).score,0)
  report.cases.pop()
  assert.throws(()=>validate(report))
})

test('CLI refuses to rank Ghost Launch against unaided mode', t => {
  const dir = mkdtempSync(join(tmpdir(),'ghost-'))
  t.after(()=>rmSync(dir,{ recursive:true, force:true }))
  const paths = [false,true].map(mode=>{
    const path=join(dir,String(mode)+'.json')
    writeFileSync(path,JSON.stringify(dossier(mode)))
    return path
  })
  const run = spawnSync(process.execPath,['src/cli.js','check',...paths],{encoding:'utf8'})
  assert.equal(run.status,1)
  assert.match(run.stderr,/tool rules/)
})
