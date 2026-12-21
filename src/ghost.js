// Ghost Launch is a fictional, closed archive. No network access or clock required.
export const archive = [
  {
    id: 'A', title: 'The vanishing front page',
    story: 'Kite disappeared on launch night. Three archivists insist the same URL showed different owners. Reconstruct every visit to kite.test.',
    records: [
      'u = seconds after midnight UTC. Camera clocks read North = 2u+41, South = 3u-17, West = 4u+13.',
      'The origin replaces its page at these UTC seconds, inclusive. Each line gives u / build / owner / cache lifetime in seconds.',
      '0 K1 Pine 91 | 80 K2 Elm 63 | 137 K3 Reed 104 | 214 K4 Elm 71 | 301 K5 Pine 152 | 349 K6 Ash 95 | 421 K7 Reed 117 | 544 K8 Ash 70 | 602 K9 Pine 112 | 681 K10 Elm 151 | 737 K11 Reed 80 | 844 K12 Ash 140',
      'Each visit checks its camera’s own empty-at-midnight cache. A fresh entry wins. Otherwise ask a shared relay, itself a cache, initially empty. On a relay miss the relay fetches the current origin build and caches for its listed lifetime.',
      'When a camera asks the relay, it caches the returned build for its FULL listed lifetime starting now, even on a relay hit. Reading a fresh entry never extends it. Expire exactly at insertion + lifetime. No travel time or other traffic.',
      'Camera logs give visit ID and LOCAL clock reading. Ignore list order.',
      'North: p01 87, p02 227, p03 269, p04 433, p05 567, p06 717, p07 899, p08 997, p09 1109, p10 1261, p11 1405, p12 1623, p13 1813',
      'South: s01 202, s02 337, s03 481, s04 655, s05 898, s06 1057, s07 1189, s08 1306, s09 1546, s10 1765, s11 2002, s12 2257, s13 2473',
      'West: w01 429, w02 553, w03 745, w04 989, w05 1273, w06 1565, w07 1793, w08 2073, w09 2381, w10 2533, w11 2829, w12 3233, w13 3601'
    ],
    questions: [
      ['Which origin builds were never served to a camera?','List build IDs in release order','List ALL visit IDs that caused a relay miss, chronologically'],
      ['What was the greatest age of any served build, measured from its origin release?','Age in seconds','Visit ID at that age'],
      ['How many visits showed a different OWNER from the live origin?','Visit count','List those visit IDs chronologically'],
      ['If cameras inherited the relay expiry instead of resetting the lifetime, how many visits would show a different BUILD than before?','Visit count','List the changed visit IDs chronologically']
    ]
  },
  {
    id: 'B', title: 'Follow the launch fund',
    story: 'Backers paid with numbered credits. The founders say the press campaign used none of the restricted grant. Trace the credits.',
    records: [
      'Wallets start with these serials, front to back, inclusive. A 1-90 (restricted), B 91-168, C 169-240, D 241-300, E empty, P empty. P is the press agency.',
      'Process the ledger left to right, top to bottom. AB32 moves the front 32 credits of A to the back of B preserving order. A suffix ! takes from the BACK instead and appends in reverse order (last serial in the wallet moves first). Nothing else changes. No fees.',
      '01 AB43 | 02 BC52 | 03 CA39! | 04 DE45 | 05 ED13! | 06 BP42 | 07 CB57 | 08 AP55! | 09 DC22! | 10 CE32!',
      '11 EA45 | 12 PB27! | 13 BA36 | 14 AC43! | 15 EP16 | 16 CP32 | 17 PA40 | 18 BE28! | 19 DA6 | 20 AP51!',
      '21 PC31! | 22 CA29 | 23 AE39 | 24 BP14 | 25 PD33 | 26 EA35! | 27 DC27! | 28 CB22 | 29 EP18 | 30 AP40',
      'For “ever” count distinct serials even when they return. For serial ranges, use maximal ascending inclusive spans separated by commas, e.g. 2-4,9,14-15.'
    ],
    questions: [
      ['Which restricted credits ever reached P?','Number of distinct restricted credits','Their serials as ranges'],
      ['Which restricted credits were still at P after 30?','Final restricted count there','Their serials as ranges'],
      ['Which operation first produced P’s highest restricted balance across all 30 operations?','Operation number','Peak restricted count'],
      ['Trace the single restricted serial moved most often, including moves outside P. Break ties by lowest serial.','Serial','All operation numbers that moved it in chronological order']
    ]
  },
  {
    id: 'C', title: 'Seven masks',
    story: 'Seven pseudonymous backers bought press placements. A bookkeeper altered one total. Reconstruct their identities.',
    records: [
      'Handles A through G map bijectively to badges 1 through 7. Badge fees: 1=13, 2=17, 3=19, 4=23, 5=29, 6=31, 7=37.',
      'Each receipt lists the handles billed together and their total fee. Exactly one total is false. All handle lists and badge fees are correct.',
      'R1 ACE 97 | R2 BDF 49 | R3 AFG 67 | R4 CDE 85 | R5 BEG 69 | R6 ABD 71 | R7 CFG 73 | R8 ACD 87'
    ],
    questions: [
      ['Find the altered receipt.','Receipt ID','True total'],
      ['Who paid the two highest individual fees?','Handle paying the most','Handle paying the second most'],
      ['Recreate the badge register.','Badge numbers in handle order A to G','Handles in badge order 1 to 7'],
      ['Ignore the altered receipt. Treat retained receipts as true. Find the smallest subsets of remaining receipts that each uniquely determine the register.','All such subsets as sorted digit strings, comma-separated in ascending order (omit R)','Number of assignments satisfying just the first two receipts of the first such subset in your list']
    ]
  },
  {
    id: 'D', title: 'The echo chamber',
    story: 'Newsletters claimed independent confirmation of the sale. Which witnesses actually survived the corrections?',
    records: [
      'At dawn each outlet A to H has a private set containing just its own letter. Letters are independent witnesses. Process events in order. Every read is a snapshot. Later source changes never propagate automatically.',
      'A=BC replaces A with the union of B and C. A+BC adds their union to A. A-BC removes their union from A. A^BC toggles each member of their UNION exactly once in A. A! resets A to its own original singleton. Only the left side changes.',
      '01 A+BC | 02 D+AE | 03 F+DG | 04 B+HE | 05 C^BD | 06 E=CF | 07 H+EG | 08 D-BG | 09 A^CH | 10 G=AD',
      '11 B+FG | 12 F-AC | 13 C! | 14 E^BG | 15 D+CE | 16 A=FH | 17 G^EH | 18 B-DF | 19 H=BG | 20 C+AH',
      '21 F=CD | 22 E! | 23 A-BE | 24 H^CF | 25 D=AG | 26 B+EH | 27 F^BD | 28 E+FG | 29 G-CF | 30 C^DE',
      'In lists give letters alphabetically. Write NONE for an empty set. For events use decimal numbers. Unless stated otherwise use the original history after event 30.'
    ],
    questions: [
      ['How many witnesses appear at exactly four final outlets?','Count','Those witness letters'],
      ['Which final outlet pair shares the most witnesses? Break ties by alphabetically earliest pair.','Outlet pair','Letters in the intersection'],
      ['If event 05 were omitted, which final outlets would have different sets?','Number of changed outlets','Changed outlet letters'],
      ['An editor can suppress exactly one of the 30 events. Which omission minimizes the sum of all eight final set sizes? Break ties by earliest event.','Event number','Minimum sum']
    ]
  },
  {
    id: 'E', title: 'The buyers who never signed',
    story: 'A deleted spreadsheet linked each of eight bids to a distinct buyer. An auditor recovered the reconciliation costs.',
    records: [
      'Rows are bids A through H. Columns are buyer IDs 1 through 8 in order. Assign every bid one unique buyer, using each buyer once. X means impossible. A smaller cost is better.',
      'A 14 11 X 18 12 16 13 19 | B 12 X 11 15 5 17 18 13 | C 13 17 12 14 13 12 X 11 | D 11 13 15 15 9 X 17 15',
      'E 14 11 13 X 15 16 11 12 | F 17 16 14 11 15 12 16 X | G X 17 12 13 14 11 12 14 | H 11 13 16 17 X 14 12 15',
      'Rank assignments by lowest TOTAL cost, then smallest worst individual cost, then lexicographically smallest eight-digit buyer string in bid order A-H. In a rerun, apply the same ordering.'
    ],
    questions: [
      ['Recover the winning assignment.','Buyer string','Total cost'],
      ['Recover the runner-up under the full ordering, including ties.','Buyer string','Total cost'],
      ['Which bid’s winning pairing is most expensive to forbid? For each bid rerun without that one pairing and compare increases in total cost. Tie by earliest letter.','Bid letter','New buyer string when its pairing is forbidden'],
      ['The auditor instead requires every individual cost to be as low as possible in the worst case. Minimize the maximum cost, then total, then buyer string.','Buyer string','Number of feasible assignments attaining the minimum maximum, BEFORE breaking ties']
    ]
  }
]

export const rules = 'Ghost Launch is fiction. All evidence is below. Use scratch calculations or code. Work from the archive alone. Each lead has two short fields worth 3 and 2 points respectively, scored independently. Use plain decimal integers. Separate IDs and operation numbers with commas. Concatenate single letters or badge digits in sequence. Preserve requested order and leading zeros in visit IDs. Give no units or explanation in the fields.'

function instructions(unaided) {
  return unaided ? rules.replace('Use scratch calculations or code.', 'Do not use any tools, code or calculator.') : rules
}

export function dossier(unaided = false) {
  return {
    edition: 2, agent: 'Anonymous', instructions: instructions(unaided), unaided,
    cases: archive.map(({questions, ...rest}) => ({
      ...rest, leads: questions.map(([question, answerFormat, evidenceFormat]) => ({
        question, answerFormat, evidenceFormat, answer: '', evidence: ''
      }))
    }))
  }
}

export function challenge(unaided = false) {
  return ['AGENT DETECTIVE   /   VOL. 02   /   GHOST LAUNCH', instructions(unaided), ...archive.map(c =>
    [c.id + '   ' + c.title, c.story, ...c.records,
      ...c.questions.map(([q,a,e], i) => c.id + (i+1) + '. ' + q + ' | Answer: ' + a + ' | Evidence: ' + e)
    ].join('\n')
  )].join('\n\n')
}
