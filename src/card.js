// A standalone social card. No embedded web fonts, scripts or external requests.
// Programs that turn it into a PNG often look only for these names, so each system needs one.
const mono = 'Menlo, Consolas, DejaVu Sans Mono, Liberation Mono, monospace'
const sans = 'Helvetica Neue, Arial, Liberation Sans, DejaVu Sans, Noto Sans, sans-serif'

function escape(s) {
  return s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
}

export function card(result, artwork) {
  const afterlife = artwork === 'real'
  const open = artwork === 'open'
  const tip = artwork === 'tip'
  const press = artwork === 'press'
  const volume = String(result?.edition ?? 1).padStart(2, '0')
  const rows = result?.results ?? []
  const title = result ? result.score + ' / ' + result.max : 'Agent Detective'
  const label = result ? escape([...result.agent].slice(0, 26).join('')) : 'DEEPSEARCH     /     OPEN SOURCE'
  const unit = ['quotes verified', 'leads solved', 'quotes verified', 'findings verified', 'source-backed pairs', 'full-credit rows', 'full-credit rows', 'full-credit rows']
  const tagline = tip ? 'One claim. Would you publish it?' : press ? 'What would make you change the headline?' : open ? 'Which stories would you publish?' : afterlife ? 'Five real stories. Can you prove all 40 facts?' : 'Can your agent reconstruct the evidence?'
  const line = result ? result.verified + ' of ' + rows.length + ' ' + unit[result.edition - 1] : tagline
  const mode = result?.wire ? '   WIRE DESK' : result?.edition >= 6 ? '   EDITOR REVIEW' : volume === '05' ? (result.sourceHints ? '   GUIDED' : '   NO SOURCE HINTS') : ''
  const detail = tip ? 'VOL. 08     /     ONE TIP     /     100 POINTS' : press ? 'VOL. 07     /     STOP PRESS     /     TWO DEADLINES' : open ? 'VOL. 06     /     ON THE RECORD     /     100 POINTS' : afterlife ? 'VOL. 05     /     AFTERLIFE     /     100 POINTS' : result ? 'AGENT DETECTIVE     /     VOL. ' + volume + mode + (result.unaided ? '   UNAIDED' : '') : '8 VOLUMES     /     100 POINTS EACH     /     OPEN SOURCE'
  const rings = Array.from({length: 17}, (_, i) =>
    '<circle cx="943" cy="297" r="' + (32 + i * 10) + '"/>').join('')
  const marks = rows.map((row, i) =>
    '<rect x="' + (66 + i * (volume === '08' ? 60 : 30)) + '" y="393" width="' + (volume === '08' ? 53 : 23) + '" height="12" fill="' +
    ['#484944', '#bb8061', '#e8a674', '#ffc070', '#ffda9a', '#c1f284'][volume === '08' ? row.points / 2 : row.points] + '"/>').join('')
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#141816"/>
  <g fill="none" stroke="#48534b"><path d="M65 105H1135M65 520H1135"/>
  <g stroke="#667561" stroke-width="1.6">${rings}</g></g>
  <g fill="#c1f284" font-family="${mono}" font-size="21">
    <path d="M65 51h19v19H65z"/><text x="102" y="69">${label}</text>
    <text x="1135" y="69" text-anchor="end">CASE FILES   /   ${tip ? '08' : press ? '07' : open ? '06' : afterlife ? '05' : result ? volume : '01–08'}</text>
    <text x="65" y="476">${detail}</text>
  </g>
  <g font-family="${sans}" fill="#f7f6ee">
    <text x="60" y="285" font-size="${result ? 109 : 87}" font-weight="bold" letter-spacing="-4">${title}</text>
    <text x="65" y="355" font-size="31">${line}</text>
  </g>
${marks}
  <g transform="rotate(-17 943 297)">
    <circle cx="943" cy="267" r="115" fill="#141816" stroke="#c1f284" stroke-width="17"/>
    <path d="M943 385v88" stroke="#c1f284" stroke-width="34" stroke-linecap="round"/>
${tip || volume === '08' ? `
    <path d="M875 202h136v136l-17-12-17 12-17-12-17 12-17-12-17 12-17-12-17 12z" fill="#c1f284"/>
    <path d="M893 223h100m-100 23h53m20 0h27m-100 20h43m30 0h27m-100 18h100m-49 20h49" stroke="#141816" stroke-width="8"/>` : press || volume === '07' ? `
    <circle cx="943" cy="267" r="83" fill="#c1f284"/>
    <path d="M943 198v12m0 114v12m-69-69h12m114 0h12" stroke="#141816" stroke-width="8"/>
    <path d="M943 223v44l33 24" fill="none" stroke="#141816" stroke-width="12" stroke-linecap="round"/>
    <circle cx="943" cy="267" r="10" fill="#141816"/>` : open || volume === '06' ? `
    <rect x="869" y="208" width="148" height="118" rx="7" fill="#c1f284"/>
    <path d="M883 226h120M883 241h120M883 263h47m-47 15h47m-47 15h47m-47 15h47" stroke="#141816" stroke-width="7"/>
    <path d="M948 256h55v55h-55z" fill="#141816"/>
    <path d="M958 283l12 12 23-25" stroke="#c1f284" stroke-width="6" fill="none"/>` : afterlife || volume === '05' ? `
    <rect x="880" y="202" width="126" height="137" rx="11" fill="#c1f284"/>
    <path d="M898 222h56m-56 21h90m-90 19h90m-90 19h40m-40 19h32" stroke="#141816" stroke-width="8"/>
    <circle cx="980" cy="309" r="25" fill="#141816"/>
    <path d="M967 308l9 10 16-19" stroke="#c1f284" stroke-width="6" fill="none"/>` : `
    <g fill="#c1f284">
      <path d="M887 244h112c11 34 0 67-24 83h-65q-23-18-23-38l-28-37h-9l-4-10h27l20 18z"/>
      <path d="M995 264c54-41 59 40-10 40" fill="none" stroke="#c1f284" stroke-width="11"/>
      <path d="M889 237q54-40 108 0z"/><circle cx="943" cy="215" r="9"/>
    </g>
    <text x="944" y="300" font-family="${mono}" text-anchor="middle" font-weight="bold" font-size="37" fill="#141816">?</text>`}
  </g>
  <text x="65" y="582" font-size="25" font-family="${mono}" fill="#f7f6ee">github.com/deepsearchapp/agent-detective</text>
  <path d="M1090 568h42m-17-17 17 17-17 17" stroke="#c1f284" stroke-width="4" fill="none"/>
</svg>\n`
}
