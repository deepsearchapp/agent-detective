// Optional live replication. Sends four public prompts to a paid model. Never part of replay.
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { arms, sheets, prompt, parse } from './test.mjs'

const [mode,folder] = process.argv.slice(2)
if (mode !== '--live' || !folder || !process.env.OPENROUTER_API_KEY)
  throw Error('Live use requires --live NEW_DIRECTORY and OPENROUTER_API_KEY')
const model = 'deepseek/deepseek-v4.1-flash'
mkdirSync(folder)
let total = 0
for (const arm of arms) {
  mkdirSync(join(folder,arm))
  await Promise.all(sheets.map(async s => {
    const request = {model, messages:[{role:'user',content:prompt(arm,s)}], max_tokens:16384, reasoning:{effort:'low'}, stream:false}
    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method:'POST', redirect:'error', signal:AbortSignal.timeout(180000),
      headers:{'Content-Type':'application/json',Authorization:'Bearer '+process.env.OPENROUTER_API_KEY},
      body:JSON.stringify(request)
    })
    if (!response.ok) throw Error('Completion failed, HTTP '+response.status)
    const data = await response.json()
    const text = data.choices?.[0]?.message?.content
    const receipt = {arm,sheet:s,model:data.model,finish:data.choices?.[0]?.finish_reason,
      input:data.usage?.prompt_tokens,output:data.usage?.completion_tokens,cost:data.usage?.cost}
    console.log(JSON.stringify(receipt))
    if (typeof text !== 'string' || !text.trim()) throw Error('No answer')
    writeFileSync(join(folder,arm,s+'.txt'),text.trim()+'\n',{flag:'wx'})
    if (!data.model?.startsWith(model) || receipt.finish !== 'stop') throw Error('Review model or completion status')
    total += receipt.cost ?? 0
    if (total > 0.10) throw Error('Stopping after reported usage passed $0.10')
    parse(s,text)
  }))
}
