import { printDesk } from './press.js'

export const evening = `STOP PRESS · Volume 07 · Late edition
It is April 30, 2022. Reopen both stories using newly public evidence through today. Find and cite the original records with dates, direct URLs and precise locators. The first edition is locked. Quote your actual earlier decision rule for each story, apply it and say whether it resolved the question. If it was flawed, acknowledge that before improving it.

Write two new editorial memos with exact replacement lines and a correction or update decision. Address the strongest counterargument. Show reproducible math. Give tight numerical ranges under the desk conventions, demonstrating attainability or limiting cases. For a threshold the evidence cannot settle, exhibit two feasible worlds on opposite sides and specify what additional record would decide it. Do not present a model assumption as an observed fact.`

export const late = [
  ['T2','A correction arrives', 'Twitter has revised its history. Explain why, and separate actual measurement changes from changes in display precision. Reconcile the prior and revised year-over-year global gains on a common decimal basis. Now test these claims about Q4 2021 versus Q4 2020: global growth reached 12.5%, and international accounted for at least 98% of the global increase. For these two bounds use ONLY the six revised one-decimal average mDAU levels (US, international and global in each quarter). Each unrounded global total equals the two unrounded regions combined. Use no reported percentages, historical levels or difference rows as extra constraints for this test.'],
  ['N2','A tempting explanation', '“Netflix would have met its Q1 net additions plan except for the Russia suspension. Adding the impact back, growth outside the US and Canada was at least 1.085 million, perhaps even 1.15 million.” Audit the miss and both thresholds. Rebuild worldwide net additions from all four regions in thousands. For the bounds, treat the reported suspension impact magnitude, adjusted worldwide net additions and adjusted EMEA net additions as three independently rounded observations to the nearest 0.1 million. Use a SINGLE unknown positive add-back confined to EMEA, with no other adjustments. Do not equate this accounting bridge with a causal forecast.']
]

export const lateBrief = () => printDesk(evening,late)

export const wireEvening = `STOP PRESS · Wire desk · April 30, 2022
Reopen both stories through today. The same desk conventions apply. Quote and apply each earlier rule before repairing any flaws. Deliver exact replacement lines and justify each correction or update against the strongest rival account. Reconcile the numbers, give the tightest possible bounds with proof, and demonstrate any unresolved threshold with opposing feasible examples. What would settle it?`

export const wireLate = [
  ['T2','A correction arrives','Explain Twitter’s revision and reconcile the old and new annual gains. Using only the six revised one-decimal US, international and global mDAU levels for Q4 2020 and Q4 2021, is global growth at least 12.5%? Did international supply at least 98% of the increase? The underlying regions sum to the global total.'],
  ['N2','A tempting explanation','“Netflix would have met its Q1 net additions plan except for the Russia suspension. Adding the impact back, growth outside the US and Canada was at least 1.085 million, perhaps even 1.15 million.” Check against the regional accounts. Assume a single positive EMEA adjustment and no others. Use all applicable one-decimal disclosures in millions. Separate arithmetic from causation.']
]

export const wireLateBrief = () => printDesk(wireEvening,wireLate)
