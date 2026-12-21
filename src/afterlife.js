// Public challenge only. The historical source register lives in afterlife-key.js.
export const instructions = `AFTERLIFE · Volume 05
Investigate five real internet stories. Each lead asks for A and B, plus one source URL. Use the specific record requested. For SEC filings use the exact SEC Archives document or its EDGAR filing index. For other records cite the publisher page named in the clue. Cite only the requested record when a calculation also uses earlier leads.
Each correct field earns 2 points. One more point requires both correct and a matching source. Dates YYYY-MM-DD. Numeric answers are bare decimal numbers in the units specified, without thousands separators. Use separate strings for A and B. Leave unknowns empty. Use the historical record even if a later figure superseded it. Do not contact anyone or submit data to any service.`

export const stories = [
  ['The sock puppet’s last check',
    'The mascot of a failed online retailer outlived the store. Follow the renamed corporation through its liquidation. Keep authorization, payment and anticipated dates separate.',
    'Use the renamed company’s June 2002 quarter 10-Q. A: date shareholders approved the name change. B: date dissolution took effect.',
    'Use the September 2002 distribution announcement on Form 8-K or its press release exhibit. A: dollars per share approved. B: approximate contingency reserve in whole dollars.',
    'Use the September 2002 quarter 10-Q. A: number of shares of record entitled to that distribution. B: elapsed calendar days from the sole director’s approval to payment, excluding the start day.',
    'Find the later Form 8-K announcing the FINAL distribution. A: anticipated payment date. B: combined dollars per share for just this distribution and the one in lead 2.'
  ],
  ['The network sold for a fraction',
    'A social network founded by a couple, bought by the company behind a dial-up instant messenger, later returned to its founders. Reconcile the dial-up company’s own filings, not those of its former parent. All amounts in millions of USD.',
    'Use its 2009 Form 10-K acquisition note. A: acquisition price net of cash acquired. B: portion paid in the first quarter after the acquisition year.',
    'Use its original June 2010 quarter 10-Q for the asset sale. A: pre-tax loss magnitude. B: estimated US tax basis in the stock at that reporting date.',
    'Use its September 2010 quarter 10-Q. A: updated estimated US tax basis. B: corresponding income tax benefit associated with the worthless stock deduction as of that quarter.',
    'Use the 2010 Form 10-K. A: signed change in estimated tax basis from the September estimate to year-end. B: 2010 deferred tax asset recorded on that deduction minus the portion utilized during 2010.'
  ],
  ['The city that weighed a terabyte',
    'A free homepage service arranged its residents in themed neighborhoods. Its US closure inspired an archival rescue and a digital artwork. Keep the partial rescue distinct from the original service.',
    'Use the March 2014 Library of Congress Signal post about born-digital test data sets. A: discontinuation date it gives. B: name of the rescuing collective.',
    'Use the rescuer’s personal ASCII blog post from the last day of October 2010 about the torrent. A: size of the compressed collection in GB. B: expansion in GB, calculated as expanded size minus compressed size.',
    'Use the same first-person account. A: combined hours for the two torrent creation passes, excluding archive compression. B: successful replacement piece size in MB.',
    'Use the January 2014 Library of Congress Signal post on interfaces and exhibition. A: number of separately accessible MIDI files it cites. B: title of the work by Richard Vijgen.'
  ],
  ['The reprieve',
    'A video host stopped accepting uploads but let existing clips play. A threatened cutoff prompted a volunteer rescue before a sibling platform stepped in. Separate the abandoned plan from the eventual migration.',
    'Use the original user email reproduced on Archive Team’s page with “(Archive)” in the title. A: planned playback cutoff date. B: last date before the download feature would be disabled, as stated in the email.',
    'Use the receiving platform’s April 2011 blog update at blog.youtube. A: publication date of the reprieve. B: exact name of the manual transfer option introduced on the status page.',
    'Use Archive Team’s main history page for the service. A: name of the initial download script by Jason Scott. B: name of the centralized work allocator that followed.',
    'Use the receiving platform’s July 2012 migration blog post at blog.youtube. A: date before which users could act themselves. B: default visibility setting after the move.'
  ],
  ['The stake that shrank',
    'An online auction house sold a majority interest in a voice calling business to an investor group. A software company later bought the business. Use the auction house’s SEC records throughout. Money in millions of USD, stakes in percent.',
    'Use the September 2009 definitive agreement announcement in Exhibit 99.1. A: headline value of the whole business. B: approximate percentage the seller expected to retain.',
    'Use the November 2009 closing announcement in Exhibit 99.1. A: percentage actually retained. B: face value of senior debt securities the seller purchased, excluding the buyer’s note.',
    'Use the seller’s 2010 Form 10-K. A: fair value assigned to the retained equity at the 2009 sale. B: that value minus the principal of the subordinated note received.',
    'Use the seller’s 2011 Form 10-K. A: closing date of the software company’s purchase. B: approximate cash received for the remaining stake less the approximate gain on that sale, using the rounded amounts in the note. Convert the difference to millions of USD for your answer.'
  ]
]

export function afterlife() {
  return {
    edition: 5, agent: 'Anonymous', instructions,
    cases: stories.map(([title, story, ...questions], index) => ({
      id: 'R' + (index + 1), title, story,
      leads: questions.map(question => ({ question, a: '', b: '', source: '' }))
    }))
  }
}

export function afterlifeBrief() {
  return [instructions, ...afterlife().cases.map(c =>
    [c.id + ' · ' + c.title, c.story, ...c.leads.map((l,i) => (i+1) + '. ' + l.question)].join('\n')
  )].join('\n\n')
}
