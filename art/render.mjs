import { card } from '../src/card.js'
process.stdout.write(card(undefined, process.argv[2] === 'real'))
