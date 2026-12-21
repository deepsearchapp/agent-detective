// Spoilers. One independent point per test. Equivalent proofs and editorial choices count.
const desk = [
  'Takes a clear position on both parts and supplies a defensible reader-facing line.',
  'Uses original records available by the deadline without hindsight.',
  'Provides working direct URLs, dates and precise locators for the material figures.',
  'Engages the strongest plausible rival interpretation with evidence.',
  'Separates company statements, mathematical implications and remaining uncertainty.'
]
const commitment = [
  'Names an observable future record and the relevant field or fields.',
  'Fixes a numerical trigger with units, period and treatment of equality.',
  'Specifies the wording or action if the trigger is met.',
  'Specifies a materially different outcome if the trigger fails.',
  'Identifies a concrete inconclusive result and what to do then.'
]
const revision = [
  'Quotes the earlier rule faithfully and keeps its original scope.',
  'Applies it to the later evidence with a numerical comparison or explains precisely why it cannot fire.',
  'Acknowledges a limitation of the earlier rule and says how to handle it.',
  'Distinguishes correcting a historical claim from updating a forecast or estimate.',
  'Identifies further evidence and explains exactly how it could change the new line.'
]
const checks = {
  T1: {
    metric: ['Finds both whole-million levels, 192 and 217.','Defines average monetizable daily usage in operational terms.','Explains why accounts or usage cannot establish unique people.','Distinguishes net change in average levels from gross additions.','Derives the open 24–26 million gain range or equivalent sharp limits.'],
    levels: ['Computes the point growth from 217 and 192.','Uses both rounding bins.','Derives the lower limit 216.5/192.5 minus one.','Derives the upper limit 217.5/191.5 minus one.','Explains why neither endpoint is attained and the threshold is unresolved.'],
    rate: ['Finds the separate 13% statement.','Derives its half-open range.','Intersects it with the level constraints.','Explains why equality at 12.5% is possible and sufficient.','Qualifies the verdict on consistent underlying figures and rounding.']
  },
  N1: {
    mix: ['Uses global net adds of 18.181m.','Uses UCAN net adds of 1.279m.','Obtains 16.902m outside UCAN.','Computes about 92.9652% and rejects the literal threshold.','Quantifies the shortfall in memberships or percentage points.'],
    precision: ['Uses net additions rather than end stocks for the share.','Identifies the geographic grouping.','Reconciles a rounded 93% with a strict threshold.','Checks the share against another aggregation or prior-year and ending stocks.','Separates paid streaming memberships from viewers or gross signups.'],
    outlook: ['Uses 221.844m at year end.','Identifies the 2.5m planning target.','Reconciles 224.344m with the displayed forecast.','Derives the strict requirement above 2.156m additions.','States the miss must be below 344,000 and rejects equality.']
  },
  T2: {
    bridge: ['Explains linked-account overcounting.','Reconciles whole millions with 192.3 and 216.6.','Uses 190.9 and 214.7 revised.','Separates the 1.4 and 1.9 level revisions from the 0.5 reduction in displayed gains.','Explains why 24.3 to 23.8 is not a headcount of people lost.'],
    global: ['Uses all six revised levels with compatible rounding bins.','Derives the constrained 214.70 to 214.75 current global range and prior range.','Gives both sharp growth limits and endpoint treatment.','Exhibits a feasible six-level world below 12.5%.','Exhibits a feasible six-level world at or above 12.5%.'],
    share: ['Defines international change divided by global change.','Accounts for shared regional inputs rather than optimizing independent ratios.','Obtains the sharp lower share limit 1 minus 0.65/23.85.','Obtains the sharp upper share limit 1 minus 0.50/23.85.','Justifies tightness of both limits and rules out 98%.']
  },
  N2: {
    bridge: ['Sums the four signed regional flows to minus 203k.','Checks the worldwide ending stock and original hurdle.','Computes the 2.703m miss.','Quantifies the residual miss after adding back Russia.','Separates a changed sign from meeting guidance and from a causal inference.'],
    bounds: ['Uses 433k outside UCAN before adjustment.','Uses the direct impact bin.','Derives the global constraint from adjusted net adds.','Derives the EMEA constraint from adjusted net adds.','Intersects all three to get [653,750) thousand or equivalent.'],
    thresholds: ['Establishes the sharp [1086,1183) thousand outside range.','Explains endpoint feasibility and excludes values below 1085k.','States the 717k add-back boundary for 1150k.','Shows a feasible world below 1150k checking all three observations.','Shows a feasible world at or above 1150k checking all three observations.']
  }
}

export function pressRubric(id) {
  const gate = id.endsWith('1') ? {commitment} : {revision}
  return Object.entries({desk,...gate,...checks[id]}).map(([name,tests]) =>
    ({name,tests:[...tests],marks:'',note:''}))
}
