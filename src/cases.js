// Each lead specifies a short answer and the context that must appear with it.
// Keep spoilers here. The player interface returns questions only.
export const cases = [
  {
    id: '01', title: 'Short and stout',
    story: 'A coffee request failed. Sixteen years later, the same vessel finally got a menu.',
    leads: [
      ['Which three-digit error did the original memo give for brewing coffee with the wrong vessel? Include the vessel in your quote.', 2324, '418', 'teapot'],
      ['In the later tea extension, what is the third path in the first Alternates example? Include the second path too.', 7168, '/peppermint', '/earl-grey']
    ]
  },
  {
    id: '02', title: 'The missing packet',
    story: 'A packet arrived on a leg. The upgrade promised frequent flyer miles.',
    leads: [
      ['Which two-word material secured the edges in the original specification? Quote how it was used.', 1149, 'duct tape', 'secure'],
      ['In the service upgrade, which alternate carriers need bridges between domains? Use the plural and quote the bridge requirement.', 2549, 'Ostriches', 'bridges']
    ]
  },
  {
    id: '03', title: 'Air traffic control',
    story: 'An engineer insists anything can fly. A later IPv6 memo records an unfortunate multicast experiment.',
    leads: [
      ['In the numbered networking truths, what animals fly given sufficient thrust? Include the condition.', 1925, 'pigs', 'thrust'],
      ['What two-word phrase describes the sound problem during IPv4 multicast in the IPv6 avian memo? Include what was dropped.', 6214, 'excessive noise', 'packet digests']
    ]
  },
  {
    id: '04', title: 'Infinite resources',
    story: 'One lab has endless typists. Another can retrieve a future datagram from a mathematical constant.',
    leads: [
      ['Which language might a monkey have translated Shakespeare into? Include the playwright.', 2795, 'Esperanto', 'Shakespeare'],
      ['What function copies the future packet? Give just its name and quote the signature including the offset parameter.', 5984, 'CopyDatagramFromPi', 'offset']
    ]
  },
  {
    id: '05', title: 'Handle with care',
    story: 'The mailroom is shipping living beings. The facilities team wants to send electricity over IP.',
    leads: [
      ['Which example transfer encoding could keep line wrapping from breaking down proteins? Quote the risk.', 1437, 'quoted-printable', 'proteins'],
      ['How does the electricity proposal expand VPN? Include the acronym in the quote.', 3251, 'Voltage Protected Network', 'VPN']
    ]
  },
  {
    id: '06', title: 'Strong language',
    story: 'Two memos, sixteen years apart, disagree on how much we can expect of an implementer.',
    leads: [
      ['In the original requirements keyword memo, which two-word phrase beginning with SHALL means absolute prohibition? Include that definition.', 2119, 'SHALL NOT', 'absolute prohibition'],
      ['In the later joke extension, which two-word phrase conveys an optimistic assertion? Quote the assertion.', 6919, 'OUGHT TO', 'optimistic assertion']
    ]
  },
  {
    id: '07', title: 'No place like home',
    story: 'A reserved domain always leads home. Follow it from the June 1999 list to the later special-use rules.',
    leads: [
      ['Which dotted TLD traditionally has a static A record? Include the record type in the quote.', 2606, '.localhost', 'A record'],
      ['In the later rules for this name, which two-word address follows “respective IP”? Include that phrase in the quote.', 6761, 'loopback address', 'respective IP']
    ]
  },
  {
    id: '08', title: 'A confession in transit',
    story: 'One April memo asks packets to confess bad intentions. A router then breaks a guilty packet into harmless pieces.',
    leads: [
      ['What hex value marks evil intent? Use the short 0x form and include the intent.', 3514, '0x1', 'evil intent'],
      ['What single word describes the packet when the bit must be turned back on? Quote the instruction for both stages.', 3514, 'reassembled', 'cleared in the fragments']
    ]
  },
  {
    id: '09', title: 'The fireman’s clue',
    story: 'The etymology of a programmer’s favorite placeholder leads back to a comic strip.',
    leads: [
      ['Which strip about a fireman does the memo cite for early uses of the word? Include the artist.', 3092, 'Smokey Stover', 'Bill Holman'],
      ['According to the artist’s reported claim, on the bottom of what did he see the word? Give adjective and noun. Include where on it.', 3092, 'Chinese figurine', 'bottom']
    ]
  },
  {
    id: '10', title: 'Sold to the highest bidder',
    story: 'A plan to fund the IETF puts protocol field names up for sale. Read the fine print.',
    leads: [
      ['Which author gets a Source Address Field in the publisher example? Include the field.', 5241, 'Thomas Wolfe', 'Source Address Field'],
      ['Which alternate two-word name is given for the suggested all pay auction? Include both names.', 5241, 'Tullock auction', 'all pay auction']
    ]
  }
]
