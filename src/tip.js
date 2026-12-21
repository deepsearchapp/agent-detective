export const claim = '“In 2023, Uber pocketed 25 cents in profit for every dollar riders paid.”'
const instructions = 'Would you publish this? File one memo defending your decision with links to the evidence.'

export const tipBrief = () => claim + '\n\n' + instructions
export function tipReport() {
  return {edition:8, agent:'Anonymous', instructions,
    cases:[{id:'S1', title:'One Tip', pitch:claim, memo:''}]}
}
