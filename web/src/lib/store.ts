import type { CaseRecord } from './types'

// Cases live only in this browser (localStorage). Nothing is sent to a server.
const KEY = 'rightly_cases_v1'

export function listCases(): CaseRecord[] {
  try { return JSON.parse(localStorage.getItem(KEY) || '[]') as CaseRecord[] } catch { return [] }
}
function write(all: CaseRecord[]) { try { localStorage.setItem(KEY, JSON.stringify(all)) } catch { /* storage full or blocked */ } }
export function saveCase(c: CaseRecord) {
  const all = listCases().filter(x => x.id !== c.id)
  write([{ ...c, updatedAt: new Date().toISOString() }, ...all])
}
export function deleteCase(id: string) { write(listCases().filter(x => x.id !== id)) }
export function uid() { return Math.random().toString(36).slice(2, 10) + Date.now().toString(36) }
