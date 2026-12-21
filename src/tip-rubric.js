// Editor only. Two points per demonstrated check. Accept equivalent evidence.
const tests = {
  verdict: [
    'Makes a clear publication decision on the original.',
    'Addresses the amount and its unit explicitly.',
    'Separately evaluates what Uber retained and what riders paid.',
    'Gives a defensible substitute sentence or a specific reason even a narrower line must wait.',
    'Distinguishes a misleading claim from an exact figure the evidence cannot determine.'
  ],
  scope: [
    'Identifies Mobility as the relevant reporting segment.',
    'Uses the full calendar year 2023 consistently.',
    'Explains why company totals would mix in other businesses.',
    'Identifies a non-ride activity inside Mobility and explains the mismatch.',
    'Distinguishes an aggregate ratio from the result of individual transactions.'
  ],
  reconstruction: [
    'Finds $19.832bn of annual Mobility revenue.',
    'Finds $4.963bn of annual Mobility Adjusted EBITDA.',
    'Reconstructs about 25.03% from those two measures.',
    'Gives the strongest defensible reading of that ratio in plain language.',
    'Avoids asserting the origin of the tip without evidence.'
  ],
  bookings: [
    'Identifies a defensible rider-spending proxy, distinct from recognized revenue.',
    'Supplies a traceable full-year Mobility bookings total or reconciliation.',
    'Obtains about $68.9bn for that proxy.',
    'Uses a ratio of annual totals or equivalent weighting.',
    'Checks the magnitude a second way, such as a quarterly margin comparison or another reported series.'
  ],
  comparison: [
    'Computes roughly 7.2% adjusted earnings on Mobility bookings.',
    'Computes roughly 28.8% revenue on Mobility bookings.',
    'Separates the revenue share from an earnings margin.',
    'Quantifies the distortion or the dollars implied by the tip on the proxy.',
    'Keeps proxy units and earnings qualifications in any proposed correction.'
  ],
  spend: [
    'Identifies the treatment of taxes, tolls or fees in bookings.',
    'Identifies how discounts or refunds affect comparability.',
    'Identifies how driver tips are treated.',
    'Explains a direction in which actual paid dollars could differ from bookings.',
    'Explicitly declines to equate bookings with actual rider cash.'
  ],
  accounting: [
    'Explains net presentation for intermediary transactions.',
    'Recognizes gross presentation in some markets.',
    'Explains the role of control or responsibility in that choice.',
    'Locates driver costs under gross presentation.',
    'Uses these differences to explain why revenue is not a uniform cut of fares.'
  ],
  earnings: [
    'Distinguishes segment Adjusted EBITDA from bottom-line profit.',
    'Identifies at least one specific excluded operating expense.',
    'Identifies shared costs outside the segment figure.',
    'Quantifies at least one relevant exclusion or reconciliation step at the right scope.',
    'Explains why consolidated costs or profits cannot simply be assigned to rides.'
  ],
  evidence: [
    'Links directly to primary evidence for the segment dollars.',
    'Links directly to primary evidence for the bookings comparison.',
    'Provides reproducible passage or table locators for the main inputs.',
    'Grounds a material definition or limitation in a specific original disclosure.',
    'Keeps calculated figures distinct from reported figures throughout.'
  ],
  uncertainty: [
    'Names the missing evidence needed to establish an actual paid-dollar denominator.',
    'Names the missing evidence needed to establish matching profit.',
    'Explains a concrete way to match scope or allocate costs without inventing an allocation.',
    'States a test that could change the publication decision.',
    'Avoids claiming an exact rider profit rate or a formal bound without establishing its assumptions.'
  ]
}

export function tipRubric() {
  return Object.entries(tests).map(([name,checks])=>({name,tests:[...checks],marks:'',note:''}))
}
