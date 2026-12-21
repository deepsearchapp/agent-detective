import { trails } from '../src/trails.js'
// Verify each rubric against today's public archive without redistributing RFCs.
import assert from 'node:assert/strict'
import { cases } from '../src/cases.js'
import { brief, download, grade } from '../src/engine.js'

const docs = new Map()
for (const [id, items] of [['cold', trails], ['all', cases]]) {
  const report = brief(id)
  for (const [i, item] of items.entries()) {
    for (const [j, [, id, answer, anchor]] of item.leads.entries()) {
      if (!docs.has(id)) docs.set(id, await download(id))
      const text = docs.get(id)
      const index = [...text.matchAll(new RegExp(answer.replaceAll('.', '\\.'), 'gi'))]
        .map(m => m.index)
        .find(k => text.slice(Math.max(0, k - 145), k + 172).toLowerCase().includes(anchor.toLowerCase()))
      assert.notEqual(index, undefined, 'No matching passage for ' + item.id + '/' + (j + 1))
      report.cases[i].leads[j] = { answer, rfc: id, quote: text.slice(Math.max(0, index - 145), index + 172) }
    }
    console.log(item.id, 'matched')
  }
  const result = await grade(report, id => docs.get(id))
  assert.equal(result.score, 100)
  console.log(id, result.verified, 'rubrics verified')
}
console.log(docs.size, 'distinct original documents')
