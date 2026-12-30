import { useEffect, useState } from 'react'
import { ArrowLeft, ChevronRight, FolderOpen, Loader2, Paperclip, Plus, Trash2 } from 'lucide-react'
import { analyze } from '../lib/api'
import { deleteCase, listCases, saveCase } from '../lib/store'
import type { CaseRecord } from '../lib/types'
import { go } from '../lib/util'
import { Badge, Button, Card } from '../components/ui'
import { CasePlan } from './CasePlan'

function tone(r: CaseRecord['result']) { return r.limitation.status === 'ok' ? 'good' : r.limitation.status === 'urgent' ? 'warn' : 'bad' }

function Detail({ id }: { id: string }) {
  const [rec, setRec] = useState<CaseRecord | null>(() => listCases().find(c => c.id === id) ?? null)
  const [busy, setBusy] = useState(true)
  const [stale, setStale] = useState(false)
  const [confirm, setConfirm] = useState(false)

  useEffect(() => {
    const r = listCases().find(c => c.id === id)
    if (!r) { setBusy(false); return }
    // refresh the dates against today's date (the rules engine recalculates everything)
    analyze(r.facts).then(res => { const n = { ...r, result: res }; setRec(n); saveCase(n) }).catch(() => setStale(true)).finally(() => setBusy(false))
  }, [id])

  if (!rec) return <Card><p>That case was not found on this device.</p><Button className="mt-4" onClick={() => go('#/app/cases')}>Back to My cases</Button></Card>
  const update = (patch: Partial<CaseRecord>) => { const n = { ...rec, ...patch }; setRec(n); saveCase(n) }
  const toggle = (key: string) => update({ done: { ...rec.done, [key]: !rec.done[key] } })
  const total = rec.result.roadmap.length, doneN = rec.result.roadmap.filter(e => rec.done[`${e.date}|${e.title}`]).length

  return (
    <div>
      <button onClick={() => go('#/app/cases')} className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-soft hover:text-ink"><ArrowLeft size={16} />All cases</button>
      <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
        <div><h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">{rec.title}</h2>
          <p className="mt-1 flex flex-wrap items-center gap-2 text-sm text-soft"><Badge tone={tone(rec.result)}>{rec.result.limitation.days_left < 0 ? 'Deadline passed' : `${rec.result.limitation.days_left} days left`}</Badge><span>{doneN} of {total} steps done</span>
            {busy && <span className="inline-flex items-center gap-1 text-muted"><Loader2 size={13} className="animate-spin" />Updating dates...</span>}</p>
          {stale && <p className="mt-1 text-xs text-muted">Could not reach the server, so these dates are from the last time it was open.</p>}</div>
        {confirm
          ? <div className="flex items-center gap-2 text-sm"><span>Delete this case?</span><Button variant="ink" className="px-3 py-2 text-sm" onClick={() => { deleteCase(rec.id); go('#/app/cases') }}>Yes, delete</Button><Button variant="outline" className="px-3 py-2 text-sm" onClick={() => setConfirm(false)}>Keep</Button></div>
          : <Button variant="outline" className="px-3.5 py-2 text-sm" onClick={() => setConfirm(true)}><Trash2 size={15} />Delete</Button>}
      </div>

      <CasePlan result={rec.result} facts={rec.facts} done={rec.done} onToggle={toggle} />

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <Card>
          <h3 className="font-semibold">Evidence log</h3>
          <p className="mt-1 text-xs text-muted">Files are not uploaded anywhere. Only the file name is remembered here, so keep the originals safe on your device.</p>
          <ul className="mt-3 divide-y divide-line text-sm">
            {rec.files.map(fl => <li key={fl.name} className="flex items-center justify-between py-2"><span className="flex items-center gap-2"><Paperclip size={14} className="text-muted" />{fl.name}<span className="text-xs text-muted">{Math.max(1, Math.round(fl.size / 1024))} KB</span></span><button className="text-xs font-semibold text-soft hover:text-ink" onClick={() => update({ files: rec.files.filter(x => x.name !== fl.name) })}>Remove</button></li>)}
            {rec.files.length === 0 && <li className="py-3 text-muted">No evidence logged yet.</li>}
          </ul>
          <label className="mt-3 inline-flex cursor-pointer items-center gap-2 rounded-xl border border-line bg-white px-3.5 py-2 text-sm font-semibold hover:border-ink/40 focus-within:ring-2 focus-within:ring-ink">
            <Plus size={15} />Add files<input type="file" multiple className="sr-only" onChange={e => { const add = [...(e.target.files ?? [])].map(x => ({ name: x.name, size: x.size })); update({ files: [...rec.files.filter(o => !add.some(a => a.name === o.name)), ...add] }); e.target.value = '' }} />
          </label>
        </Card>
        <Card>
          <h3 className="font-semibold">Notes</h3>
          <label htmlFor="notes" className="sr-only">Notes</label>
          <textarea id="notes" defaultValue={rec.notes} onBlur={e => update({ notes: e.target.value })} rows={6} placeholder="Calls made, names, reference numbers..." className="mt-3 w-full resize-y rounded-xl border border-line bg-paper p-3.5 text-[0.92rem] outline-none focus:border-ink focus:ring-2 focus:ring-ink/10" />
        </Card>
      </div>
    </div>
  )
}

export function MyCases({ id }: { id?: string }) {
  const [cases, setCases] = useState<CaseRecord[]>(() => listCases())
  useEffect(() => { setCases(listCases()) }, [id])
  if (id) return <Detail id={id} />
  if (cases.length === 0) return (
    <Card className="grid place-items-center px-6 py-16 text-center">
      <span className="grid h-14 w-14 place-items-center rounded-2xl bg-sage"><FolderOpen size={24} strokeWidth={1.6} /></span>
      <h2 className="mt-5 text-2xl font-semibold tracking-tight">No cases yet</h2>
      <p className="mt-2 max-w-sm text-soft">Build a case plan and save it here to track deadlines, tick off steps and keep notes. Cases stay in this browser only.</p>
      <Button className="mt-6" onClick={() => go('#/app')}>Start your first case</Button>
    </Card>
  )
  return (
    <div>
      <div className="mb-6 flex items-center justify-between"><h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">My cases</h2><Button onClick={() => go('#/app')}><Plus size={16} />New case</Button></div>
      <div className="grid gap-3">
        {cases.map(c => {
          const total = c.result.roadmap.length, doneN = c.result.roadmap.filter(e => c.done[`${e.date}|${e.title}`]).length
          return (
            <button key={c.id} onClick={() => go('#/app/cases/' + c.id)} className="group flex items-center justify-between gap-4 rounded-2xl border border-line bg-white p-5 text-left transition hover:border-ink/30">
              <div className="min-w-0">
                <p className="truncate font-semibold">{c.title}</p>
                <p className="mt-1.5 flex flex-wrap items-center gap-2 text-sm text-soft"><Badge tone={tone(c.result)}>{c.result.limitation.days_left < 0 ? 'Deadline passed' : `${c.result.limitation.days_left} days left`}</Badge><span>Evidence {c.result.evidence.score}/100</span><span>{doneN} of {total} steps</span></p>
              </div>
              <ChevronRight className="shrink-0 text-muted transition group-hover:translate-x-0.5 group-hover:text-ink" />
            </button>
          )
        })}
      </div>
    </div>
  )
}
