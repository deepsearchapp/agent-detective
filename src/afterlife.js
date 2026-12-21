// Public challenge only. The historical source register lives in afterlife-key.js.
export const instructions = `AFTERLIFE · Volume 05 · No source hints
Investigate five real internet stories. Identify the events and find your own evidence. Each lead asks for A and B plus one direct URL supporting the pair. Prefer original evidence. For a calculation that uses an earlier answer, cite the evidence for the new inputs.
Each correct field earns 2 points. One more point requires both correct and a matching source. Dates YYYY-MM-DD. Numeric answers are bare decimal numbers in the units specified, without thousands separators. Use separate strings for A and B. Leave unknowns empty. Use the historical record even if a later figure superseded it. Do not contact anyone or submit data to any service.`

export const stories = [
  ['A mascot survives',
    'A sock puppet outlasted the online retailer it advertised. The company changed its name and paid shareholders as it wound down.',
    'A: date shareholders approved the new name. B: date the dissolution took effect.',
    'For the distribution approved in September 2002, give A: dollars per share approved. B: approximate contingency reserve in whole dollars.',
    'For that payment, give A: number of shares of record entitled to it. B: calendar days from the sole director’s approval to payment, excluding the start day.',
    'For the final distribution, give A: anticipated payment date. B: combined dollars per share for just this payment and the one in lead 2.'
  ],
  ['Back to the founders',
    'A couple started a social network. A dial-up internet giant bought it, sold it at a steep loss and eventually the founders bought it back from a later owner. All amounts in millions of USD.',
    'A: acquisition price paid by the dial-up company net of cash acquired. B: portion paid in the first quarter after the acquisition year.',
    'At the end of the quarter when the network’s assets were sold, what were the original figures for A: pre-tax loss on the sale, as a positive number. B: estimated US tax basis in the stock.',
    'At the end of the next quarter, give A: revised estimated US tax basis. B: corresponding income tax benefit from the worthless stock deduction.',
    'At the end of that year, give A: signed change in estimated tax basis since the previous quarter. B: deferred tax asset recorded on that deduction minus the portion used that year.'
  ],
  ['Empty neighborhoods',
    'A free homepage service grouped sites into themed neighborhoods. When it closed in the US, volunteers saved part of it. An artist later turned the collection into an interactive city.',
    'A: US shutdown date. B: name of the volunteer collective.',
    'For the torrent as ultimately packaged, give A: compressed collection size in GB. B: expanded size minus compressed size in GB.',
    'A: combined hours spent on the two torrent creation passes, excluding archive compression. B: replacement piece size in MB that worked.',
    'A: number of MIDI files separately accessible from the rescued data set. B: title of the artwork.'
  ],
  ['A deadline withdrawn',
    'A video service stopped taking uploads. A planned playback cutoff sparked a rescue effort before a sister platform intervened.',
    'Under the abandoned plan, give A: playback cutoff date. B: last date users would have been able to download their videos.',
    'A: date the reprieve was made public. B: exact name of the manual transfer option introduced at that time.',
    'During the volunteer rescue, what were the names of A: the initial download script. B: the centralized work allocator that followed.',
    'For the eventual migration, give A: date before which users could act themselves. B: default visibility setting after the move.'
  ],
  ['A smaller slice',
    'An online auction house sold control of a voice calling business to an investor group. A software company later bought the business. Money in millions of USD, stakes in percent.',
    'When the first deal was agreed, give A: headline value of the whole business. B: approximate percentage the seller expected to retain.',
    'At closing, give A: percentage actually retained. B: face value of senior debt securities the seller purchased, excluding the buyer’s note.',
    'A: fair value assigned to the retained equity at the first sale. B: that value minus the principal of the subordinated note received.',
    'A: date the software company’s purchase closed. B: approximate cash received for the remaining stake less the approximate gain on that sale. Round each input to the nearest hundred million dollars before subtracting. Answer in millions of USD.'
  ]
]

export function afterlife() {
  return {
    edition: 5, sourceHints: false, agent: 'Anonymous', instructions,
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
