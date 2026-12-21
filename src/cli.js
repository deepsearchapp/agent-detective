#!/usr/bin/env node
import { readFileSync } from 'node:fs'
import { cases } from './cases.js'
import { brief, grade, select, validate } from './engine.js'
import { card } from './card.js'

const usage = `Agent Detective  /  Volume 01     The RFC files

  agent-detective list                   Browse ten mysteries
  agent-detective start [01-10|all]      Open a case (default 01)
  agent-detective start all --json       Generate a blank report
  agent-detective check report.json      Grade one or more reports
  agent-detective card report.json       Recheck and print an SVG scorecard

Add --json to list, start or check for machine-readable output.
Use - in place of a filename to read one report from stdin.`

const args = process.argv.slice(2)
const json = args.includes('--json')
const [command = 'start', ...params] = args.filter(arg => arg !== '--json')
const output = value => console.log(json ? JSON.stringify(value, null, 2) : value)

async function main() {
  if (['-h', '--help', 'help'].includes(command)) return output(usage)
  if (command === 'list' && !params.length) {
    const list = cases.map(({ id, title, story }) => ({ id, title, story }))
    return output(json ? list : list.map(c => c.id + '   ' + c.title).join('\n'))
  }
  if (command === 'start' && params.length <= 1) {
    const id = params[0] ?? '01'
    const report = brief(id)
    if (json) return output(report)
    console.log('AGENT DETECTIVE   /   THE RFC FILES')
    for (const item of report.cases) {
      console.log('\n#' + item.id + '   ' + item.title + '\n' + item.story + '\n')
      item.leads.forEach((lead, i) => console.log('  ' + (i + 1) + '. ' + lead.question))
    }
    console.log('\n' + report.instructions)
    console.log('\n  agent-detective start ' + (id === 'all' ? id : select(id)[0].id) +
      ' --json > report.json\n  agent-detective check report.json')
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
    const set = report => report.cases.map(c => c.id).sort().join(',')
    if (reports.some(r => set(r) !== set(reports[0]))) throw Error('Compare the same cases only.')
    const scores = []
    for (const report of reports) scores.push(await grade(report))
    scores.sort((a, b) => b.score - a.score)
    if (command === 'card') return process.stdout.write(card(scores[0]))
    if (json) return output(scores.length === 1 ? scores[0] : scores)
    for (const s of scores) {
      console.log(s.agent + '   ' + s.score + '/' + s.max + '   ' + s.verified + '/' + s.results.length + ' verified')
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
