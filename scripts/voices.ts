import { listeningBank } from '../content/listening'
import { mkdirSync, writeFileSync } from 'node:fs'
mkdirSync('.local', { recursive: true })
writeFileSync(
  '.local/scripts.json',
  JSON.stringify([...new Map(listeningBank.map(({ group, audio }) => [group, { group, audio }])).values()]),
)
