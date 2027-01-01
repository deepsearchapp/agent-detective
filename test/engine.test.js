import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { readFileSync, mkdtempSync, writeFileSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { brief, grade, validate } from '../src/engine.js'
import { card } from '../src/card.js'

const passage = 'Fixture: brewing in the teapot returns code 418.'
const read = async id => {
  assert.equal(id, 2324)
  return passage
}
function fixture(patch = {}) {
  const r = brief('01')
  r.cases[0].leads[0] = { answer: '418', rfc: 2324, quote: passage, ...patch }
  return r
}

test('the player sees no answer keys', () => {
  const r = brief('all')
  assert.equal(r.cases.length, 10)
  assert.doesNotMatch(JSON.stringify(r), /2324|418|peppermint/)
  assert.throws(() => brief('11'))
})

for (const [name, patch, score] of [
  ['wrong answer', { answer: '200' }, 0],
  ['no source', { rfc: null }, 2],
  ['wrong number', { rfc: 5555 }, 2],
  ['invented quote', { quote: 'A malicious teapot will return 418 for everyone.' }, 3],
  ['missing context', { quote: '413, 414 and 418 are numbers.' }, 3],
  ['too long', { quote: '418 teapot' + 'z'.repeat(311) }, 3],
  ['whitespace folded', { quote: passage.replace('code ', 'code\n   ') }, 5]
]) test(name, async () => {
  const result = await grade(fixture(patch), read)
  assert.equal(result.score, score)
  assert.equal(result.verified, Number(score === 5))
  assert.equal(result.max, 10)
})

test('curly quotes and long dashes count as their plain forms', async () => {
  const text = 'The brewer\'s note -- "do not use a tea-pot" -- lists code 418 for a teapot.'
  const quote = 'brewer’s note — “do not use a tea‑pot” — lists code 418 for a teapot'
  const result = await grade(fixture({ quote }), async () => text)
  assert.equal(result.score, 5)
  assert.equal(text.indexOf(result.results[0].quote), result.results[0].offset)
  assert.equal((await grade(fixture({ quote: quote.replace('note', 'rule') }), async () => text)).score, 3)
  const trail = brief('T2')
  trail.cases[0].leads[0].answer = 'Harvard’s'
  assert.equal((await grade(trail, async () => text)).score, 2)
})

test('reject invalid, repeated or empty submissions', () => {
  for (const bad of [null, {}, { edition: 1, agent: 'A', cases: [] },
    fixture({ rfc: 'https://example.org' }), fixture({ answer: [] }),
    { ...fixture(), agent: '\u001b[2J' }, { ...fixture(), cases: [...fixture().cases, ...fixture().cases] }])
    assert.throws(() => validate(bad))
})

test('no fetch on a mismatch, no score on an outage', async () => {
  const offline = async () => { throw Error('offline') }
  assert.equal((await grade(fixture({ rfc: 999 }), offline)).score, 2)
  await assert.rejects(grade(fixture(), offline), /No score issued/)
})

test('card escapes untrusted agent labels', async () => {
  const r = await grade({ ...fixture(), agent: '<image/>&' }, read)
  assert.match(card(r), /&lt;image\/&gt;&amp;/)
  assert.doesNotMatch(card(r), /<image/)
})

function run(args, input) {
  return spawnSync(process.execPath, ['src/cli.js', ...args], { encoding: 'utf8', input })
}

test('CLI pipes, JSON errors, SVG', () => {
  const template = run(['start', 'all', '--json']).stdout
  assert.equal(JSON.parse(run(['check', '-', '--json'], template).stdout).max, 100)
  assert.match(run(['card', '-'], template).stdout, /^<svg/)
  const bad = run(['check', '-', '--json'], 'not json')
  assert.equal(bad.status, 1)
  assert.match(JSON.parse(bad.stderr).error, /Invalid JSON/)
})

test('compare like for like and rank by total score', t => {
  const dir = mkdtempSync(join(tmpdir(), 'detective-'))
  t.after(() => rmSync(dir, { recursive: true }))
  const files = ['a', 'b'].map(name => join(dir, name))
  writeFileSync(files[0], JSON.stringify(brief('01')))
  writeFileSync(files[1], JSON.stringify(fixture({ rfc: null })))
  assert.deepEqual(JSON.parse(run(['check', ...files, '--json']).stdout).map(s => s.score), [2, 0])
  writeFileSync(files[1], JSON.stringify(brief('02')))
  assert.equal(run(['check', ...files]).status, 1)
})

test('--version matches package.json', () => {
  const { version } = JSON.parse(readFileSync('package.json', 'utf8'))
  const result = spawnSync(process.execPath, ['src/cli.js', '--version'], { encoding: 'utf8' })
  assert.equal(result.status, 0, result.stderr)
  assert.equal(result.stdout.trim(), version)
})
