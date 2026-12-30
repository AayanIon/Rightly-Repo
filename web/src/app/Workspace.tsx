import { useEffect, useState } from 'react'
import { getInfo } from '../lib/api'
import type { Info } from '../lib/types'
import { listCases } from '../lib/store'
import { cn, go } from '../lib/util'
import { Container } from '../components/ui'
import { MyCases } from './MyCases'
import { NewCase } from './NewCase'

export function Workspace({ route }: { route: string }) {
  const [info, setInfo] = useState<Info | null>(null)
  const [err, setErr] = useState('')
  useEffect(() => { getInfo().then(setInfo).catch(e => setErr((e as Error).message)) }, [])
  const isCases = route.startsWith('/app/cases')
  const caseId = route.split('/')[3]
  const n = listCases().length
  const tab = (active: boolean) => cn('rounded-lg px-4 py-2 text-sm font-semibold transition', active ? 'bg-ink text-paper' : 'text-soft hover:bg-ink/5 hover:text-ink')
  return (
    <Container className="py-8 sm:py-12">
      <div className="mb-8 inline-flex gap-1 rounded-xl border border-line bg-white p-1" role="tablist">
        <button role="tab" aria-selected={!isCases} className={tab(!isCases)} onClick={() => go('#/app')}>New case</button>
        <button role="tab" aria-selected={isCases} className={tab(isCases)} onClick={() => go('#/app/cases')}>My cases{n > 0 ? ` (${n})` : ''}</button>
      </div>
      {err && <div role="alert" className="rounded-2xl border border-[#f1b5ae] bg-[#FFF1EF] p-5 text-[#7a1b11]">Could not reach the Rightly server. Start the program (<code>rightly.exe</code>) and refresh this page. ({err})</div>}
      {!info && !err && <p className="text-soft">Loading...</p>}
      {info && (isCases ? <MyCases id={caseId} /> : <NewCase info={info} />)}
    </Container>
  )
}
