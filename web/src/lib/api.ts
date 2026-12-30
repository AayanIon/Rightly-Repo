import type { DirItem, Facts, Info, Result } from './types'

// All calls go to the C++ server. Nothing here makes a legal decision.
export async function getInfo(): Promise<Info> {
  const r = await fetch('/api/info')
  if (!r.ok) throw new Error('The Rightly server did not answer.')
  return r.json()
}

export async function extractFacts(story: string): Promise<Partial<Facts>> {
  const r = await fetch('/api/extract', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ story }) })
  const d = await r.json()
  if (d.error) throw new Error(d.error)
  return d.facts as Partial<Facts>
}

export async function analyze(f: Facts): Promise<Result> {
  const body = { ...f, amount_paid: f.amount_paid ?? -1, claim_amount: f.claim_amount ?? 0 }
  const r = await fetch('/api/analyze', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
  const d = await r.json()
  if (d.errors && d.errors.length) throw new Error(d.errors.join(' '))
  return d as Result
}

export async function getDirectory(): Promise<DirItem[]> {
  const r = await fetch('/api/directory')
  return r.ok ? r.json() : []
}
