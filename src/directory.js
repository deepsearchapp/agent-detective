// The historical tables are public. No current endpoints are involved.
export const mission = `Lost Directory · Expert archive audit
A museum has merged incompatible editions of early internet directories. Repair the catalog using the original RFC Editor plain-text files. Use the printed tables, even where you spot errors. Do not contact any listed party or system.
Each of ten questions has two independent findings worth five points each. Use decimal numbers unless specified. Return numeric lists in increasing order, comma separated without ranges or labels. If asked to give a sequence, keep the specified sequence. For an RFC give the bare number.
For 1–5 compare the two Socket Number List memos of December 1972 and April 1973. Match by decimal HOST number, ignoring spelling and capitalization of names. Use individual host rows, not general recommendations, unless specified.
For 6–10 use only the Assigned Numbers editions from November 1977 through September 1981 inclusive: RFCs 739, 750, 755, 758, 762, 770, 776 and 790, in that order. Examine service socket or port tables, not protocol or network IDs. "First" is relative to these editions.`

export const tasks = [
  ['Copy service migration', 'Which host IDs moved CPYNET from 7 to 69?', 'Which host IDs kept CPYNET at 7 across both lists?'],
  ['Terminal census', 'Which host IDs changed Echo from 5 to 7?', 'Among those hosts, which had no CPYNET listing in either edition?'],
  ['Back on the map', 'Which IDs explicitly marked not tested in the older list are in the later user-only group?', 'Which other IDs appear in that later group but were not marked untested in the older list?'],
  ['The graphics desk', 'Sum the six decimal graphics terminal sockets for UCSB in the newer list.', 'Convert the largest of those six to octal. Give the digits only.'],
  ['The remote job office', 'At UCLA-CCN, sum the three socket numbers marked with EBCDIC, ASCII or TTY brackets in the older list, ignoring spelling errors.', 'How much did this sum increase in the newer list?'],
  ['Two jobs for one number', 'In which edition do CPYNET and Trivial File Transfer share a decimal socket in separate rows?', 'Which editions instead print both Unassigned and Trivial File Transfer on separate rows for that same decimal socket?'],
  ['A printing error', 'Which editions explicitly pair the decimal unassigned interval 98–127 with a descending octal interval?', 'Give the two printed octal endpoints in printed order, as digits.'],
  ['The disappearing database', 'Which edition last assigns the speech database at decimal 65?', 'In the first edition where that socket is explicitly unassigned, list every decimal port from 42 through 63 with a named assignment, excluding unassigned ranges.'],
  ['Traffic through London', 'Which edition first lists a contiguous run of odd NIFTP-via-UCL assignments starting at 99? Give the RFC.', 'Sum those decimal NIFTP-via-UCL port numbers in that first edition, excluding other transfer services.'],
  ['The disappearing artwork', 'What decimal number carries Graphics in the experimental range in the first edition?', 'Give the RFC number of the earliest later edition marking that number unassigned, followed by the new decimal number for Graphics in that same edition.']
]

export function directory() {
  return {
    edition: 4, agent: 'Anonymous', instructions: mission,
    cases: tasks.map(([title, first, second], i) => ({
      id: 'L' + (i+1), title,
      leads: [first,second].map(question => ({ question, answer: '' }))
    }))
  }
}

export function auditBrief() {
  return [mission, ...tasks.map(([title,a,b],i) => (i+1)+'. '+title+'\nA. '+a+'\nB. '+b)].join('\n\n')
}
