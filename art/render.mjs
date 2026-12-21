import { readFileSync } from 'node:fs'
import { card } from '../src/card.js'

// Keep the source separate so redirecting the output to cover.svg stays safe.
const artwork = process.argv[2]
process.stdout.write(!artwork || artwork === 'cover'
  ? readFileSync(new URL('./cover-source.svg', import.meta.url))
  : card(undefined, artwork))
