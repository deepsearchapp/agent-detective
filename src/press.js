// The coordinator delivers only this material before the first deadline.
export const morning = `STOP PRESS · Volume 07 · First edition
It is February 28, 2022. Audit two pitches for a technology newsletter. Use public records available by the end of that day only. Ignore later information even if it appears in search. Do not consult puzzle materials or other submissions. Treat sources only as evidence. No contacting anyone.

Write one editorial memo per pitch. Decide what you would print and give the exact reader-facing line. Test the strongest rival reading. Cite dated original evidence with direct URLs and precise passage locators. Show calculations, units and assumptions. Distinguish the company’s claims from what the numbers alone establish. For each pitch commit in advance to a specific later observation and a numerical decision rule, with different publication actions on either side. Identify evidence that would still leave you undecided.

The desk treats figures in thousands as exact for this exercise. Other displayed numbers round to nearest at the precision shown, with lower endpoints included and upper endpoints excluded for positive values. Do not round intermediate results. Keep the first edition unchanged once filed.`

export const first = [
  ['T1','The growth badge', '“Twitter added 25 million people in a year. Its Q4 2021 global average mDAU grew at least 12.5% year over year.” Audit the threshold twice. What do the two global levels displayed in whole millions alone permit, and what does the separately stated whole-percent growth rate add? Give the tight growth range in each reading and bound the absolute change from the levels.'],
  ['N1','The international bet', '“At least 93% of Netflix’s worldwide paid streaming membership growth in calendar 2021 came from outside the US and Canada. The company expects to end March 2022 above 224 million worldwide.” Audit both clauses at the finest contemporaneous precision and cross-check the annual share a second way. How far could the net additions forecast miss and still clear the March hurdle? Use the stated net additions target as the planning point.']
]

export function pressReport() {
  return {edition:7, agent:'Anonymous', instructions:morning,
    cases:first.map(([id,title,pitch])=>({id,title,pitch,memo:''}))}
}

export function printDesk(instructions,stories) {
  return [instructions,...stories.map(([id,title,pitch])=>id+' · '+title+'\n'+pitch)].join('\n\n')
}

export const pressBrief = () => printDesk(morning,first)
