import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { spawnSync } from 'node:child_process'
import { tipReport } from '../src/tip.js'
import { reviewSheet } from '../src/open-grade.js'

const cli = (...args) => spawnSync(process.execPath, ['src/cli.js', ...args], { encoding: 'utf8' })
const utf16 = text => Buffer.from('\uFEFF' + text.replaceAll('\n', '\r\n'), 'utf16le')

function folder(t) {
  const dir = mkdtempSync(join(tmpdir(), 'agent-detective-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  return dir
}

function filed(report) {
  report.agent = 'Writer'
  report.cases[0].memo = 'Hold it — “25 cents” still needs a source.'
  return report
}

test('reports saved as UTF-16 or with a byte order mark are read', t => {
  const file = join(folder(t), 'report.json')
  const report = filed(tipReport())
  const text = JSON.stringify(report, null, 2)
  for (const bytes of [utf16(text), Buffer.from('\uFEFF' + text)]) {
    writeFileSync(file, bytes)
    const { stdout, stderr } = cli('review', file, '--json')
    assert.equal(stderr, '')
    assert.deepEqual(JSON.parse(stdout), reviewSheet(report))
    assert.match(cli('check', file).stderr, /Independent review/)
  }
  writeFileSync(file, utf16(text.slice(0, -1)))
  assert.match(cli('check', file).stderr, /Invalid JSON/)
})

test('One Tip can be played and reviewed in Windows PowerShell', { skip: process.platform !== 'win32' }, t => {
  const dir = folder(t)
  const save = (name, ...args) => {
    const file = join(dir, name)
    const { status, stderr } = spawnSync('powershell.exe', ['-NoProfile', '-Command',
      '[Console]::OutputEncoding = [Text.Encoding]::GetEncoding(437); node src/cli.js ' + args.join(' ') +
      " --json > '" + file + "'; exit $LASTEXITCODE"], { encoding: 'utf8' })
    assert.equal(status, 0, stderr)
    return [file, JSON.parse(readFileSync(file, 'utf16le').slice(1))]
  }
  const [report, blank] = save('report.json', 'start', 'tip')
  assert.deepEqual(blank, tipReport())
  writeFileSync(report, JSON.stringify(filed(blank)))
  const [review, sheet] = save('review.json', 'review', "'" + report + "'")
  sheet.review.reviewer = 'Desk'
  for (const row of sheet.review.cases[0].rows) Object.assign(row, { marks: '11111', note: 'Checked' })
  writeFileSync(review, JSON.stringify(sheet))
  assert.match(cli('check', review).stdout, /100\/100.*reviewed by Desk/)
})
