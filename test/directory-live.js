// Reconstruct all twenty answers from the published tables. Spoilers ahead.
import assert from 'node:assert/strict'
import { directory } from '../src/directory.js'
import { download, grade } from '../src/engine.js'

const text = {}
const editions = [739,750,755,758,762,770,776,790]
for (const id of [433,503,...editions]) text[id] = await download(id)

function hostRows(t) {
  const rows = t.slice(t.indexOf('1 UCLA-NMC 1 Telnet'))
  const hosts = [...rows.matchAll(/\b(\d+) [A-Za-z0-9-]+(?: \(a\))? 1 Telnet\b/g)]
  return new Map(hosts.map((m,i) => [+m[1], rows.slice(m.index, hosts[i+1]?.index)]))
}
const old = hostRows(text[433]), newer = hostRows(text[503])
const ids = [...old.keys()]
const changes = (from,to) => ids.filter(n => old.get(n).includes(from) && newer.get(n)?.includes(to))
const echo = changes(' 5 Echo',' 7 Echo')
const untested = text[433].split('Following hosts not tested ')[1].split(' [')[0].match(/\b\d+ (?=[A-Z])/g).map(Number)
const userOnly = text[503].split('no server sockets ')[1].split(' Neigus')[0].match(/\b\d+ (?=[A-Z])/g).map(Number)
const graphics = newer.get(3).match(/([\d, ]+) Graphics terminal sockets/)[1].split(',').map(Number)
const sum = ns => ns.reduce((a,b)=>a+b,0)
const jobs = rows => sum([...rows.get(65).matchAll(/(\d+) NET\w+ \[/g)].map(m=>+m[1]))

const search = re => editions.filter(id => re.test(text[id]))
const inverted = search(/98-127 (\d+)-(\d+) unassigned/i)
const endpoints = text[inverted[0]].match(/98-127 (\d+)-(\d+) unassigned/i).slice(1)
const retired = search(/65 101 unassigned/i)[0]
const named = text[retired].match(/41 51 Graphics (.*?)47-63/)[1]
const london = search(/99 143 CADC - NIFTP via UCL/)[0]
const route = [...text[london].matchAll(/(\d+) \d+ \w+ - NIFTP via UCL/g)].map(m=>+m[1])
const art = text[739].match(/(\d+) \d+ Graphics \[1,26\]/)[1]
const revised = search(new RegExp(art+' 357 unassigned','i'))[0]
const solutions = [
  [changes(' 7 CPYNET',' 69 CPYNET'),changes(' 7 CPYNET',' 7 CPYNET')],
  [echo,echo.filter(n=>!(old.get(n)+newer.get(n)).includes('CPYNET'))],
  [userOnly.filter(n=>untested.includes(n)),userOnly.filter(n=>!untested.includes(n))],
  [sum(graphics), Math.max(...graphics).toString(8)],
  [jobs(old),jobs(newer)-jobs(old)],
  [search(/69 105 CPYNET 69 105 Trivial File Transfer/),search(/69 105 Unassigned \[JBP\] 69 105 Trivial File Transfer/i)],
  [inverted,endpoints],
  [search(/65 101 Speech Data Base/).at(-1), [...named.matchAll(/(\d+) \d+ [A-Z]/g)].map(m=>m[1])],
  [london,sum(route)],
  [art,[revised,text[revised].match(/(\d+) \d+ Graphics \[1,26\]/)[1]]]
]
const report = directory()
report.cases.forEach((item,i)=>item.leads.forEach((row,j)=>{ row.answer=String(solutions[i][j]) }))
const score = await grade(report)
assert.deepEqual(score.results.filter(r=>r.points!==5),[],JSON.stringify(solutions))
console.log('Lost Directory verified against all ten original tables.')
