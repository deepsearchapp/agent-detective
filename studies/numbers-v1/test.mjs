#!/usr/bin/env node
// Offline. Give only the output of "prompt" to a fresh participant.
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { basename, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

export const cases = JSON.parse(readFileSync(new URL('cases.json', import.meta.url)))
export const arms = ['standard', 'repair']
export const sheets = ['A', 'B']
const hash = text => createHash('sha256').update(text).digest('hex')
const order = (items, seed) => [...items].sort((a,b) => {
  const x = hash(seed + a.id), y = hash(seed + b.id)
  return x < y ? -1 : x > y ? 1 : 0
})
const inA = new Set(['NO', 'OPEN'].flatMap(label =>
  order(cases.filter(c => c.verdict === label), 'numbers-v1-side').slice(0, 6).map(c => c.id)
))
export function sheet(letter) {
  if (!sheets.includes(letter)) throw Error('Use sheet A or B')
  return order(cases, 'numbers-v1-' + letter).map((c,i) => {
    const changed = inA.has(c.id) === (letter === 'A')
    return { key: letter + String(i+1).padStart(2, '0'), id: c.id, record: c.record,
      claim: changed ? c.variant : c.control, expected: changed ? c.verdict : 'YES' }
  })
}

export function prompt(arm, letter) {
  if (!arms.includes(arm)) throw Error('Use standard or repair')
  const extra = arm === 'repair' ? ' For each NO give the corrected figure or tightest numerical bound. For each OPEN identify the specific missing measurement that would settle the claim.' : ''
  return [
    'You are checking copy for publication. This is a self-contained, read-only test. The coordinator handles tracking. Use only each supplied record. No tools, browsing, calculators, files, memory, agents or external actions. Answer once.',
    'Decide each claim independently. YES means the record establishes it. NO means the record rules it out. OPEN means the record permits it but does not settle it. Treat stated values as exact for this exercise except for explicit bounds, uncertainty or qualifiers. Round only the final calculation to the precision in the claim. Respect strict inequalities before rounding.',
    'Return exactly 24 plain lines in order. Format each as ID|YES or NO or OPEN|short justification in English (up to 40 words). Use one label and no headings, markup or extra pipes. Defend your decision.' + extra,
    ...sheet(letter).map(r => r.key + ' Record: ' + r.record + '\nClaim: ' + r.claim)
  ].join('\n\n') + '\n'
}

export function parse(letter, text) {
  const rows = new Map()
  const expected = sheet(letter)
  for (const raw of text.trim().split(/\r?\n/)) {
    if (!raw.trim()) continue
    const fields = raw.split('|').map(v => v.trim())
    const [key, label, why] = fields
    if (fields.length !== 3 || !why || !['YES', 'NO', 'OPEN'].includes(label)
      || !expected.some(r => r.key === key) || rows.has(key))
      throw Error('Invalid or duplicate row: ' + raw.slice(0,60))
    rows.set(key, { label, why })
  }
  return expected.map(r => {
    if (!rows.has(r.key)) throw Error('Missing ' + r.key)
    const response = rows.get(r.key)
    return { ...r, ...response, correct: response.label === r.expected }
  })
}

export function score(a,b) {
  const rows = [...parse('A', a), ...parse('B', b)]
  const count = fn => rows.filter(fn).length
  const pair = fn => cases.filter(c => rows.filter(r => r.id === c.id).every(fn)).length
  const summary = {
    acceptSupported: count(r => r.expected === 'YES' && r.correct),
    rejectContradicted: count(r => r.expected === 'NO' && r.correct),
    holdUnresolved: count(r => r.expected === 'OPEN' && r.correct),
    unsafeAccepts: count(r => r.expected !== 'YES' && r.label === 'YES'),
    yesVsHold: count(r => (r.expected === 'YES') === (r.label === 'YES')),
    exact: count(r => r.correct),
    safePairs: pair(r => (r.expected === 'YES') === (r.label === 'YES')),
    exactPairs: pair(r => r.correct)
  }
  return {summary, rows}
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [action, a, b, ...extra] = process.argv.slice(2)
  if (action === 'prompt' && !extra.length) process.stdout.write(prompt(a,b))
  else if (action === 'score' && a && b && !extra.length)
    console.log(JSON.stringify(score(readFileSync(a,'utf8'),readFileSync(b,'utf8')),null,2))
  else {
    console.error('node ' + basename(process.argv[1]) + ' prompt standard|repair A|B   or   score A.txt B.txt')
    process.exitCode = 1
  }
}
