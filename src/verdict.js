// Spoilers. Answer and supporting result are independent, in archive order.
const key = {
  A: [
    ['K4,K6,K8,K10', 'p01,p03,p04,s05,s09,s11,w12,p13'],
    ['283', 'w11'],
    ['25', 'p02,w01,s02,w02,s03,w03,w04,p05,w05,s06,w06,s07,p07,s08,w07,p08,w08,w09,s10,p10,w10,p11,w11,s12,p12'],
    ['12', 's02,w02,w03,s04,w05,p08,w08,p10,w10,w11,s12,p12']
  ],
  B: [
    ['52', '1-16,24-43,75-90'],
    ['38', '1-14,24-43,87-90'],
    ['30', '38'],
    ['24', '1,13,14,22,30']
  ],
  C: [
    ['R6', '67'],
    ['C', 'A'],
    ['6273514', 'FBDGEAC'],
    ['235,238,245', '8']
  ],
  D: [
    ['3', 'ACD'],
    ['BD', 'ABCD'],
    ['5', 'ABCDH'],
    ['18', '17']
  ],
  E: [
    ['25318467', '85'],
    ['25813467', '85'],
    ['A', '73852461'],
    ['23857461', '1']
  ]
}

export function validateGhost(report) {
  if (typeof report.unaided !== 'boolean') throw Error('Keep the unaided flag from the template.')
  if (!Array.isArray(report.cases) || report.cases.length !== 5)
    throw Error('Ghost Launch requires all five cases.')
  for (const [i, item] of report.cases.entries()) {
    if (item?.id !== Object.keys(key)[i] || !Array.isArray(item.leads) || item.leads.length !== 4)
      throw Error('Keep cases A–E in order with four leads each.')
    for (const row of item.leads) {
      if (typeof row?.answer !== 'string' || typeof row.evidence !== 'string')
        throw Error('Each lead needs an answer and evidence as strings.')
    }
  }
}

function matches(actual, expected) {
  let value = actual.trim().toUpperCase().replace(/[‐-―−]/g, '-').replace(/\s*-\s*/g, '-')
  if (/^[A-Z]+$/.test(expected)) return value.replace(/[,\s]/g, '') === expected
  if (/^\d{7,8}$/.test(expected)) return value.replace(/[,\s]/g, '') === expected
  value = value.replace(/\s*,\s*|\s+/g, ',').replace(/(^|,)0+(?=\d)/g, '$1')
  return value === expected.toUpperCase()
}

export function gradeGhost(report) {
  const results = report.cases.flatMap(item => item.leads.map((row, i) => {
    const [answer, evidence] = key[item.id][i]
    const answerOK = matches(row.answer, answer)
    const evidenceOK = matches(row.evidence, evidence)
    const points = (answerOK ? 3 : 0) + (evidenceOK ? 2 : 0)
    const status = ['neither field', '', 'evidence only', 'answer only', '', 'verified'][points]
    return { case: item.id, lead: i+1, points, status, answerOK, evidenceOK }
  }))
  return {
    edition: 2, agent: report.agent, unaided: report.unaided, max: 100,
    score: results.reduce((n,r) => n + r.points, 0),
    verified: results.filter(r => r.points === 5).length, results
  }
}

// Lost Directory is a frozen audit of the printed historical tables.
// See test/directory-live.js for an independent reconstruction.
const findings = [
  ['2,13,69,86,133', '4,15,66'],
  ['2,13,31,69,86,133', '31'],
  ['7,19,138', '5,12,32,197'],
  ['11034', '4001'],
  ['39', '180'],
  ['770', '776,790'],
  ['750,755,758', '142,136'],
  ['755', '42,43,45'],
  ['762', '848'],
  ['239', '750,41']
]

export function validateDirectory(report) {
  if (report.cases.length !== findings.length ||
      report.cases.some((c,i) => c?.id !== 'L'+(i+1) || !Array.isArray(c.leads) ||
        c.leads.length !== 2 || c.leads.some(l => typeof l?.answer !== 'string')))
    throw Error('Keep L1–L10 in order with two string answers each.')
}

export function gradeDirectory(report) {
  const results = report.cases.flatMap((c,i) => c.leads.map((row,j) => {
    const expected = findings[i][j]
    const value = row.answer.trim().replace(/\s*,\s*|\s+/g, ',')
    const correct = value === expected
    return { case: c.id, lead: j ? 'B' : 'A', points: correct ? 5 : 0,
      status: correct ? 'verified' : value ? 'incorrect finding' : 'unanswered' }
  }))
  const verified = results.filter(r => r.points === 5).length
  return { edition: 4, agent: report.agent, score: verified*5, max: 100, verified, results }
}
