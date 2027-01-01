#!/usr/bin/env node
import './proxy.js'
import { readFileSync } from 'node:fs'
import { trails } from './trails.js'
import { cases } from './cases.js'
import { brief, grade, select, validate } from './engine.js'
import { dossier, challenge } from './ghost.js'
import { directory, auditBrief } from './directory.js'
import { afterlife, afterlifeBrief } from './afterlife.js'
import { reviewAfterlife } from './afterlife-grade.js'
import { tipBrief, tipReport } from './tip.js'
import { pressReport, pressBrief, wireReport, wireBrief } from './press.js'
import { reveal } from './press-grade.js'
import { openReport, openBrief } from './open.js'
import { reviewSheet } from './open-grade.js'
import { card } from './card.js'

const usage = `Agent Detective  /  Eight volumes

  node src/cli.js start tip              Volume 08 · One Tip (one claim, one memo)
  node src/cli.js start press            Volume 07 · Stop Press (two deadlines)
  node src/cli.js start wire             Stop Press with fewer instructions
  node src/cli.js reveal first.json --json  Lock first edition and issue the update
  node src/cli.js start open             Volume 06 · On the Record (editorial memos)
  node src/cli.js review report.json --json  Prepare an independent review for Volumes 06–08
  node src/cli.js start real             Volume 05 · Afterlife (no source hints)
  node src/cli.js review report.json     Afterlife sources and solutions (spoilers)
  node src/cli.js start expert           Volume 04 · Lost Directory (expert)
  node src/cli.js start cold             Volume 03 · Cold Trail (hard, research)
  node src/cli.js start ghost            Volume 02 · Ghost Launch (offline)
  node src/cli.js start unaided          Ghost Launch without tools or code
  node src/cli.js list                   Browse all eight volumes
  node src/cli.js start [01-10|all]      Open a case (default 01)
  node src/cli.js start all --json       Generate a blank report
  node src/cli.js check report.json      Grade one or more reports
  node src/cli.js card report.json       Recheck and print an SVG scorecard

Use --version to print the version.
Add --json to list, start, reveal, check or review for machine-readable output.
Use - in place of a filename to read one report from stdin.`

const args = process.argv.slice(2)
const json = args.includes('--json')
const [command = 'start', ...params] = args.filter(arg => arg !== '--json')
const output = value => console.log(json ? stringify(value) : value)

function read(file) {
  const bytes = readFileSync(file === '-' ? 0 : file)
  const encoding = bytes[0] === 0xff && bytes[1] === 0xfe ? 'utf-16le' : 'utf-8'
  return JSON.parse(new TextDecoder(encoding).decode(bytes))
}

function stringify(value) {
  const text = JSON.stringify(value, null, 2)
  if (process.platform !== 'win32' || process.stdout.isTTY) return text
  return text.replace(/[^\0-\x7f]/g, c => '\\u' + c.charCodeAt().toString(16).padStart(4, '0'))
}

async function main() {
  if (['-h', '--help', 'help'].includes(command)) return output(usage)
  if (command === '--version') {
    const {version} = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'))
    return output(json ? {version} : version)
  }
  if (command === 'list' && !params.length) {
    const list = [
      ...[...cases, ...trails].map(({ id, title, story }) => ({ id, title, story })),
      {id: 'tip', title: 'One Tip', story: 'Would you publish it?'},
      {id: 'press', title: 'Stop Press', story: 'Commit to a decision before the next deadline.'},
      {id: 'open', title: 'On the Record', story: 'Decide what to publish, correct or hold.'},
      {id: 'real', title: 'Afterlife', story: 'Follow the paper trail of five internet businesses.'},
      {id: 'ghost', title: 'Ghost Launch', story: 'Reconstruct a fictional launch from five files.'},
      {id: 'expert', title: 'Lost Directory', story: 'Reconcile ten editions of two historical directories.'}
    ]
    return output(json ? list : list.map(c => c.id + '   ' + c.title).join('\n'))
  }
  if (command === 'start' && params.length <= 1) {
    const id = params[0] ?? '01'
    const custom = new Map([
      ['tip', [tipReport, tipBrief]],
      ['wire', [wireReport, wireBrief]],
      ['press', [pressReport, pressBrief]],
      ['open', [openReport, openBrief]],
      ['real', [afterlife, afterlifeBrief]],
      ['expert', [directory, auditBrief]],
      ['ghost', [dossier, challenge]],
      ['unaided', [() => dossier(true), () => challenge(true)]]
    ])
    if (custom.has(id)) {
      const [template, print] = custom.get(id)
      if (json) return output(template())
      console.log(print())
      if (id === 'press' || id === 'wire') return console.log('\n  node src/cli.js start ' + id + ' --json > first.json\n  File both memos, then give first.json to your coordinator.')
      if (id === 'open' || id === 'tip') return console.log('\n  node src/cli.js start ' + id + ' --json > report.json\n  Give the completed report to a separate editor for review.')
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
  if (['reveal','review'].includes(command) && params.length === 1) {
    const report = read(params[0])
    if (command === 'reveal') {
      if (report?.edition !== 7) throw Error('Reveal needs a Stop Press first edition.')
      validate(report)
      return console.log(stringify(reveal(report)))
    }
    if ([6,7,8].includes(report?.edition)) {
      validate(report)
      const sheet = reviewSheet(report)
      return console.log(stringify(sheet))
    }
    if (report?.edition !== 5) throw Error('Review needs a report from Volumes 05–08.')
    const score = await grade(report)
    const review = reviewAfterlife(score)
    if (json) return output({ ...score, results: review })
    for (const r of review) {
      console.log(r.case + '.' + r.lead + '   ' + r.points + '/5   ' + r.title + '   (' + r.status + ')')
      console.log(r.question + '\nA  ' + r.a + '    B  ' + r.b + '\n' + r.note + '\n' + r.source)
      for (const url of r.alternates ?? []) console.log(url)
      if (!score.sourceHints) {
        for (const url of r.additionalSources ?? []) console.log(url)
        if (r.rounded) console.log('A  ' + r.rounded.a + '    B  ' + r.rounded.b + '    ' + r.rounded.source)
        if (r.observed)
          for (const url of [r.observed.source, ...(r.observed.additionalSources ?? [])]) console.log('A  ' + r.observed.a + '    ' + url)
        if (r.alternateTitle) console.log('B  ' + r.alternateTitle + '    ' + r.titleSource)
      }
      console.log()
    }
    return
  }
  if (command === 'check' || command === 'card') {
    if (!params.length || (command === 'card' && (json || params.length !== 1)) ||
        (params.length > 1 && params.includes('-'))) throw Error(usage)
    const reports = params.map(file => {
      const report = read(file)
      validate(report)
      return report
    })
    const set = report => JSON.stringify([
      report.edition, !!report.unaided, report.edition === 5 && (report.sourceHints ?? true),
      report.edition >= 6 && report.review?.reviewer, report.edition === 7 && !!report.wire, report.cases.map(c => c.id).sort()
    ])
    if (reports.some(r => set(r) !== set(reports[0]))) throw Error('Compare the same cases only. Match brief, tool rules, source hints and reviewer too.')
    const scores = []
    for (const report of reports) scores.push(await grade(report))
    scores.sort((a, b) => b.score - a.score)
    if (command === 'card') return process.stdout.write(card(scores[0]))
    if (json) return output(scores.length === 1 ? scores[0] : scores)
    for (const s of scores) {
      console.log(s.agent + (s.unaided ? ' (unaided)' : s.wire ? ' (wire desk)' : '') + '   ' + s.score + '/' + s.max + '   ' + s.verified + '/' + s.results.length + (s.edition >= 6 ? ' full rows · reviewed by ' + s.reviewer : ' verified'))
      if (s.edition === 5) console.log((s.sourceHints ? '  Guided   ' : '  No source hints   ') + s.facts + '/40 facts   ' + s.sources + '/20 source matches')
      for (const row of s.results) {
        const link = row.source ?? row.unlisted
        console.log('  ' + row.case + '.' + row.lead + '   ' + row.points + (s.edition === 8 ? '/10   ' : '/5   ') + row.status +
          (link ? '   ' + link : ''))
      }
    }
    return
  }
  throw Error(usage)
}

main().catch(error => {
  const message = error instanceof SyntaxError ? 'Invalid JSON. Generate a template with start --json.' : error.message
  console.error(json ? JSON.stringify({ error: message }) : message)
  process.exitCode = 1
}).finally(() => {
  // A proxy can keep the connection of a request that timed out for minutes, and Node.js would wait for that.
  process.stdout.write('', () => process.exit())
})
