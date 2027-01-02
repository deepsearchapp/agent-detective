import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFile, spawn, spawnSync } from 'node:child_process'
import { once } from 'node:events'
import { existsSync, readdirSync, readFileSync, mkdtempSync, writeFileSync, rmSync } from 'node:fs'
import { createServer } from 'node:http'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { promisify } from 'node:util'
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

test('every text on the card names a font for macOS, Windows and Linux', async () => {
  const fonts = [...card(await grade(fixture(), read)).matchAll(/font-family="([^"]*)"/g)].map(([, names]) => names)
  assert.ok(fonts.length >= 4)
  for (const names of fonts) assert.match(names, /^(?:Menlo, Consolas|Helvetica Neue, Arial), .*(?:DejaVu|Liberation) Sans/)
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

test('an installed skill has the instructions and no answers', () => {
  // Installers copy the whole repository for a SKILL.md at its root.
  assert.ok(!existsSync('SKILL.md'))
  assert.deepEqual(readdirSync('skills/agent-detective'), ['SKILL.md'])
  const { version } = JSON.parse(readFileSync('package.json', 'utf8'))
  assert.ok(readFileSync('skills/agent-detective/SKILL.md', 'utf8').includes(`agent-detective.git at v${version}.`))
})

const needsProxySupport = !process.allowedNodeEnvironmentFlags.has('--use-env-proxy') && 'needs Node.js 22.21'
test('the proxy from the environment is used, and its refusal is reported', { skip: needsProxySupport }, async t => {
  const dir = mkdtempSync(join(tmpdir(), 'detective-'))
  t.after(() => rmSync(dir, { recursive: true }))
  const file = join(dir, 'report.json')
  writeFileSync(file, JSON.stringify(fixture()))
  const asked = []
  const proxy = createServer().on('connect', (request, socket) => {
    asked.push(request.url)
    socket.end('HTTP/1.1 403 Forbidden\r\n\r\n')
  })
  await new Promise(resolve => proxy.listen(0, '127.0.0.1', resolve))
  const address = '127.0.0.1:' + proxy.address().port
  const env = { ...process.env, https_proxy: address, HTTPS_PROXY: address, no_proxy: '', NO_PROXY: '', NODE_USE_ENV_PROXY: '' }
  const check = promisify(execFile)(process.execPath, ['src/cli.js', 'check', file], { env })
  const { code, stderr } = await check.catch(error => error)
  proxy.close()
  assert.deepEqual(asked, ['www.rfc-editor.org:443'])
  assert.equal(code, 1)
  assert.match(stderr, /rfc2324\.txt \(.*403.*\)\. Retry later\. No score issued/)
})

const blocked = 'data:text/javascript,globalThis.fetch=async()=>new Response("",{status:403,headers:{"x-deny-reason":"host_not_allowed"}})'
test('a proxy that answers in place of the site is recognized', () => {
  const { status, stderr } = spawnSync(process.execPath, ['--import', blocked, 'src/cli.js', 'check', '-'], { encoding: 'utf8', input: JSON.stringify(fixture()) })
  assert.equal(status, 1)
  assert.match(stderr, /rfc2324\.txt \(a proxy blocked the request\)\. Retry later/)
})

test('a command ends with its answer or when it is stopped, even if the proxy never answers', { skip: needsProxySupport }, async t => {
  const dir = mkdtempSync(join(tmpdir(), 'detective-'))
  t.after(() => rmSync(dir, { recursive: true }))
  const file = join(dir, 'report.json')
  writeFileSync(file, JSON.stringify(fixture()))
  const proxy = createServer().on('connect', (request, socket) => {
    socket.on('error', () => {})
    t.after(() => socket.destroy())
  })
  await new Promise(resolve => proxy.listen(0, '127.0.0.1', resolve))
  t.after(() => proxy.close())
  const address = '127.0.0.1:' + proxy.address().port
  const env = { ...process.env, https_proxy: address, HTTPS_PROXY: address, no_proxy: '', NO_PROXY: '', NODE_USE_ENV_PROXY: '' }
  const args = ['src/cli.js', 'check', file]
  const soon = 'data:text/javascript,const{timeout}=AbortSignal;AbortSignal.timeout=()=>timeout.call(AbortSignal,500)'
  const run = promisify(execFile)(process.execPath, ['--import', soon, ...args], { env, timeout: 10000 })
  const { code, stderr } = await run.catch(error => error)
  assert.equal(code, 1)
  assert.match(stderr, /due to timeout/)

  // Windows can't replace one process with another, so there the second one goes on for a while.
  if (process.platform === 'win32') return
  const child = spawn(process.execPath, args, { env })
  await once(proxy, 'connect')
  child.kill('SIGKILL')
  // The output stays open as long as any process can write to it.
  await once(child, 'close', { signal: AbortSignal.timeout(5000) })
})
