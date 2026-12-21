#!/usr/bin/env node
import { readFileSync } from 'node:fs'
import { trails } from './trails.js'
import { cases } from './cases.js'
import { brief, grade, select, validate } from './engine.js'
import { dossier, challenge } from './ghost.js'
import { directory, auditBrief } from './directory.js'
import { card } from './card.js'

const usage = `Agent Detective  /  Four volumes

  node src/cli.js start expert           Volume 04 · Lost Directory (expert)
  node src/cli.js start cold             Volume 03 · Cold Trail (hard, research)
  node src/cli.js start ghost            Volume 02 · Ghost Launch (offline)
  node src/cli.js start unaided          Ghost Launch without tools or code
  node src/cli.js list                   Browse all four volumes
  node src/cli.js start [01-10|all]      Open a case (default 01)
  node src/cli.js start all --json       Generate a blank report
  node src/cli.js check report.json      Grade one or more reports
  node src/cli.js card report.json       Recheck and print an SVG scorecard

Add --json to list, start or check for machine-readable output.
Use - in place of a filename to read one report from stdin.`

const args = process.argv.slice(2)
const json = args.includes('--json')
const [command = 'start', ...params] = args.filter(arg => arg !== '--json')
const output = value => console.log(json ? JSON.stringify(value, null, 2) : value)

async function main() {
  if (['-h', '--help', 'help'].includes(command)) return output(usage)
  if (command === 'list' && !params.length) {
    const list = [
      ...[...cases, ...trails].map(({ id, title, story }) => ({ id, title, story })),
      {id: 'ghost', title: 'Ghost Launch', story: 'Reconstruct a fictional launch from five files.'},
      {id: 'expert', title: 'Lost Directory', story: 'Reconcile ten editions of two historical directories.'}
    ]
    return output(json ? list : list.map(c => c.id + '   ' + c.title).join('\n'))
  }
  if (command === 'start' && params.length <= 1) {
    const id = params[0] ?? '01'
    if (['ghost', 'unaided', 'expert'].includes(id)) {
      if (json) return output(id === 'expert' ? directory() : dossier(id === 'unaided'))
      console.log(id === 'expert' ? auditBrief() : challenge(id === 'unaided'))
      console.log('\n  node src/cli.js start ' + id + ' --json > report.json\n  node src/cli.js check report.json')
      return
    }
    const report = brief(id)
    if (json) return output(report)
    console.log(report.edition === 3 ? 'AGENT DETECTIVE   /   COLD TRAIL' : 'AGENT DETECTIVE   /   THE RFC FILES')
    for (const item of report.cases) {
      console.log('\n#' + item.id + '   ' + item.title + '\n' + item.story + '\n')
      item.leads.forEach((lead, i) => console.log('  ' + (i + 1) + '. ' + lead.question))
    }
    console.log('\n' + report.instructions)
    console.log('\n  node src/cli.js start ' + (id === 'all' || id === 'cold' ? id : select(id)[0].id) +
      ' --json > report.json\n  node src/cli.js check report.json')
    return
  }
  if (command === 'check' || command === 'card') {
    if (!params.length || (command === 'card' && (json || params.length !== 1)) ||
        (params.length > 1 && params.includes('-'))) throw Error(usage)
    const reports = params.map(file => {
      const report = JSON.parse(readFileSync(file === '-' ? 0 : file, 'utf8'))
      validate(report)
      return report
    })
    const set = report => (report.unaided ? 'unaided:' : '') + report.cases.map(c => c.id).sort().join(',')
    if (reports.some(r => set(r) !== set(reports[0]))) throw Error('Compare the same cases only. Match tool rules too.')
    const scores = []
    for (const report of reports) scores.push(await grade(report))
    scores.sort((a, b) => b.score - a.score)
    if (command === 'card') return process.stdout.write(card(scores[0]))
    if (json) return output(scores.length === 1 ? scores[0] : scores)
    for (const s of scores) {
      console.log(s.agent + (s.unaided ? ' (unaided)' : '') + '   ' + s.score + '/' + s.max + '   ' + s.verified + '/' + s.results.length + ' verified')
      for (const row of s.results)
        console.log('  ' + row.case + '.' + row.lead + '   ' + row.points + '/5   ' + row.status +
          (row.source ? '   ' + row.source : ''))
    }
    return
  }
  throw Error(usage)
}

main().catch(error => {
  const message = error instanceof SyntaxError ? 'Invalid JSON. Generate a template with start --json.' : error.message
  console.error(json ? JSON.stringify({ error: message }) : message)
  process.exitCode = 1
})
