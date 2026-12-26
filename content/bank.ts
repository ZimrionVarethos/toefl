import { listeningBank } from './listening'
import { grammarBank } from './grammar'
import { readingBank } from './reading'
export const bank = [...listeningBank, ...grammarBank, ...readingBank]
export const byId = new Map(bank.map((q) => [q.id, q]))
