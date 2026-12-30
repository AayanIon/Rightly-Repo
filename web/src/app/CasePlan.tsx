import { useEffect, useState } from 'react'
import { CalendarPlus, Check, ChevronDown, Copy, Download, TriangleAlert } from 'lucide-react'
import { getDirectory } from '../lib/api'
import type { DirItem, Facts, Result, Why } from '../lib/types'
import { copyText, cn, download, inr } from '../lib/util'
import { Badge, Button, Card } from '../components/ui'

export function WhyPanel({ list }: { list: Why[] }) {
  return (
    <details className="group mt-3 text-sm">
      <summary className="flex cursor-pointer list-none items-center gap-1 font-semibold text-ink [&::-webkit-details-marker]:hidden">Why this answer? <ChevronDown size={15} className="transition-transform group-open:rotate-180" /></summary>
      <div className="mt-2 space-y-2">
        {list.map((w, i) => (
          <div key={i} className="rounded-xl border border-line bg-paper p-3 text-[0.82rem] leading-relaxed text-soft">
            <p className="font-semibold text-ink">{w.rule}</p>
            <p className="mt-0.5">{w.working}</p>
            <p className="mt-2"><span className="font-medium text-ink">Source:</span> {w.source.title}{' '}
              {w.source.url && <a className="font-semibold text-ink underline underline-offset-2" href={w.source.url} target="_blank" rel="noreferrer">open</a>}</p>
            {w.source.summary && <p className="mt-1">{w.source.summary}</p>}
            {w.source.status && <p className="mt-2"><Badge>{w.source.status}</Badge></p>}
          </div>
        ))}
      </div>
    </details>
  )
}

function Tile({ k, big, tone, sub, why }: { k: string; big: string; tone: 'good' | 'warn' | 'bad'; sub: string; why: Why[] }) {
  const c = { good: 'text-[#2f6b0f]', warn: 'text-[#9a6a00]', bad: 'text-[#b3261e]' }[tone]
  return (
    <Card className="p-5">
      <p className="text-[0.7rem] font-semibold uppercase tracking-[0.12em] text-muted">{k}</p>
      <p className={cn('mt-1.5 text-2xl font-semibold tracking-tight', c)}>{big}</p>
      <p className="mt-1.5 text-[0.86rem] leading-snug text-soft">{sub}</p>
      <WhyPanel list={why} />
    </Card>
  )
}

function CopyButton({ text }: { text: string }) {
  const [done, setDone] = useState(false)
  return <Button variant="outline" className="px-3.5 py-2 text-sm" onClick={async () => { if (await copyText(text)) { setDone(true); setTimeout(() => setDone(false), 1400) } }}>{done ? <><Check size={15} />Copied</> : <><Copy size={15} />Copy</>}</Button>
}

interface Props { result: Result; facts: Facts; done?: Record<string, boolean>; onToggle?: (key: string) => void }

export function CasePlan({ result: d, facts, done, onToggle }: Props) {
  const [doc, setDoc] = useState<'legal_notice' | 'complaint'>('legal_notice')
  const [dir, setDir] = useState<DirItem[] | null>(null)
  useEffect(() => { getDirectory().then(setDir).catch(() => setDir([])) }, [])
  const lim = d.limitation, cov = d.coverage
  const score = d.evidence.score

  return (
    <div className="space-y-5">
      {d.mode === 'expired' && <Banner tone="bad">Your two-year filing period appears to have ended. Read the roadmap and speak to a legal-aid lawyer soon.</Banner>}
      {d.mode === 'urgent' && <Banner tone="warn">Time is short. This plan skips the waiting steps so that you can file before the deadline.</Banner>}
      {d.notes.map((n, i) => <Banner key={i} tone="bad">{n.text}</Banner>)}
      {d.polish_error && <Banner tone="warn">{d.polish_error}</Banner>}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Tile k="Covered by consumer law?" big={cov.status === 'covered' ? 'Yes' : cov.status === 'check' ? 'Check first' : 'Probably not'} tone={cov.status === 'covered' ? 'good' : cov.status === 'check' ? 'warn' : 'bad'} sub={cov.reasons.join(' ')} why={cov.why} />
        <Tile k="Filing deadline" big={lim.days_left < 0 ? 'Expired' : `${lim.days_left} days left`} tone={lim.status === 'ok' ? 'good' : lim.status === 'urgent' ? 'warn' : 'bad'} sub={lim.headline} why={lim.why} />
        <Tile k="Where to file" big={d.forum.tier.charAt(0).toUpperCase() + d.forum.tier.slice(1) + ' Commission'} tone="good" sub={`${d.forum.headline} ${d.forum.territorial}`} why={d.forum.why} />
        <Tile k="Filing fee" big={d.fee.amount === 0 ? 'Nil' : 'Rs ' + d.fee.amount.toLocaleString('en-IN')} tone="good" sub={d.fee.headline} why={d.fee.why} />
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <div className="flex items-center justify-between"><h3 className="font-semibold">Evidence strength</h3><Badge tone={d.evidence.level === 'strong' ? 'good' : d.evidence.level === 'moderate' ? 'warn' : 'bad'}>{score} / 100 · {d.evidence.level}</Badge></div>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-line"><div className="h-full rounded-full bg-lime transition-all duration-700" style={{ width: `${score}%` }} /></div>
          <ul className="mt-4 divide-y divide-line">
            {d.evidence.items.map(it => (
              <li key={it.key} className="py-2.5 text-[0.9rem]">
                <p className={cn('flex items-start gap-2', it.have ? 'text-ink' : 'text-soft')}><span className={cn('mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full text-[0.6rem]', it.have ? 'bg-lime text-ink' : 'border border-line')}>{it.have && <Check size={10} strokeWidth={3} />}</span>{it.label}</p>
                {!it.have && <p className="ml-6 mt-0.5 text-[0.8rem] text-muted">{it.advice}</p>}
              </li>
            ))}
          </ul>
          <p className="mt-2 text-xs text-muted">This shows how complete your paperwork is. It does not predict the result.</p>
          <WhyPanel list={d.evidence.why} />
        </Card>

        <Card>
          <h3 className="font-semibold">What you might recover</h3>
          <p className="text-xs text-muted">Illustration only, not a prediction</p>
          <div className="mt-4 grid grid-cols-3 gap-2.5">
            {([['Refund you ask for', d.compensation.refund], ['With 6% interest', d.compensation.mid], ['With 12% interest', d.compensation.high]] as [string, number][]).map(([k, v]) => (
              <div key={k} className="rounded-xl bg-paper p-3"><p className="text-[0.95rem] font-semibold tracking-tight sm:text-lg">{inr(v)}</p><p className="mt-0.5 text-[0.7rem] leading-tight text-muted">{k}</p></div>
            ))}
          </div>
          <ul className="mt-4 list-disc space-y-1 pl-5 text-[0.82rem] text-soft">{d.compensation.assumptions.map(a => <li key={a}>{a}</li>)}</ul>
          <WhyPanel list={d.compensation.why} />
        </Card>
      </div>

      <Card>
        <div className="flex flex-wrap items-center justify-between gap-3"><h3 className="font-semibold">Your roadmap</h3>
          <Button variant="outline" className="px-3.5 py-2 text-sm" onClick={() => download('rightly-dates.ics', d.ics, 'text/calendar')}><CalendarPlus size={16} />Add dates to my calendar</Button></div>
        <ol className="mt-5 space-y-0">
          {d.roadmap.map(e => {
            const key = `${e.date}|${e.title}`
            const isDone = !!done?.[key]
            return (
              <li key={key} className="relative flex gap-4 pb-6 last:pb-0">
                <span aria-hidden className="absolute left-[0.6rem] top-6 h-[calc(100%-1rem)] w-px bg-line last:hidden" />
                {onToggle ? (
                  <button onClick={() => onToggle(key)} aria-pressed={isDone} aria-label={`Mark "${e.title}" as ${isDone ? 'not done' : 'done'}`} className={cn('relative z-10 mt-0.5 grid h-[1.3rem] w-[1.3rem] shrink-0 place-items-center rounded-full border transition', isDone ? 'border-lime bg-lime' : 'border-ink/30 bg-white hover:border-ink')}>{isDone && <Check size={12} strokeWidth={3} />}</button>
                ) : <span className={cn('relative z-10 mt-1.5 h-3 w-3 shrink-0 rounded-full', e.tag === 'deadline' ? 'bg-[#e5493a]' : e.tag === 'file' ? 'bg-lime ring-2 ring-ink/10' : 'bg-ink/80')} style={{ marginLeft: 4, marginRight: 3 }} />}
                <div className={cn(isDone && 'opacity-50')}>
                  <p className="text-xs font-semibold text-soft">{e.pretty}</p>
                  <p className={cn('font-semibold', isDone && 'line-through')}>{e.title}</p>
                  <p className="text-[0.88rem] leading-relaxed text-soft">{e.detail}</p>
                </div>
              </li>
            )
          })}
        </ol>
        <WhyPanel list={d.roadmap_why} />
      </Card>

      <Card>
        <h3 className="font-semibold">Escalation ladder: ready-to-send drafts</h3>
        <div className="mt-4 space-y-5">
          {d.ladder.map(s => (
            <div key={s.title}>
              <div className="flex flex-wrap items-center justify-between gap-2"><p className="text-sm font-semibold">{s.title} <span className="font-normal text-muted">· {s.when}</span></p><CopyButton text={s.body} /></div>
              <pre className="mt-2 max-h-64 overflow-auto whitespace-pre-wrap rounded-xl border border-line bg-paper p-4 font-mono text-[0.78rem] leading-relaxed text-soft">{s.body}</pre>
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-semibold">Your documents</h3>
          <div className="inline-flex rounded-xl border border-line bg-paper p-1" role="tablist">
            {([['legal_notice', 'Legal notice'], ['complaint', 'Complaint']] as const).map(([k, l]) => (
              <button key={k} role="tab" aria-selected={doc === k} onClick={() => setDoc(k)} className={cn('rounded-lg px-3.5 py-1.5 text-sm font-semibold transition', doc === k ? 'bg-ink text-paper' : 'text-soft hover:text-ink')}>{l}</button>
            ))}
          </div>
        </div>
        <pre className="mt-4 max-h-[26rem] overflow-auto whitespace-pre-wrap rounded-xl border border-line bg-paper p-5 font-mono text-[0.78rem] leading-relaxed">{d.documents[doc]}</pre>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <Button className="px-4 py-2.5 text-sm" onClick={() => download(`${doc}.txt`, d.documents[doc])}><Download size={16} />Download .txt</Button>
          <CopyButton text={d.documents[doc]} />
          <span className="text-xs text-muted">{d.polished ? 'Facts wording polished by AI from your story. Check it carefully.' : 'Facts wording built from your form answers.'}</span>
        </div>
        {d.documents.annexures.length > 0 && <p className="mt-3 text-xs text-muted">Annexures listed: {d.documents.annexures.length}. Name the attached files to match.</p>}
      </Card>

      <Card>
        <h3 className="font-semibold">Where to get help</h3>
        {dir === null ? <p className="mt-3 text-sm text-muted">Loading directory...</p> : dir.length === 0 ? <p className="mt-3 text-sm text-muted">The directory could not be loaded.</p> : (
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {dir.map(i => (
              <div key={i.name} className="rounded-xl border border-line border-l-[3px] border-l-lime bg-paper p-4 text-[0.84rem] leading-relaxed text-soft">
                <p className="font-semibold text-ink">{i.name}</p>
                {[i.type, i.areas, i.city, i.contact, i.website, i.notes].filter(Boolean).map((v, k) => <p key={k}>{v}</p>)}
              </div>
            ))}
          </div>
        )}
      </Card>
      <p className="text-xs leading-relaxed text-muted">Rightly gives general information, not legal advice. Sample directory entries marked SAMPLE are fictional. Verify contacts and figures before relying on them. Case: {facts.product || d.category_label}.</p>
    </div>
  )
}

function Banner({ tone, children }: { tone: 'bad' | 'warn'; children: React.ReactNode }) {
  return (
    <div role="alert" className={cn('flex items-start gap-3 rounded-2xl border p-4 text-[0.92rem] leading-relaxed', tone === 'bad' ? 'border-[#f1b5ae] bg-[#FFF1EF] text-[#7a1b11]' : 'border-[#ecd28a] bg-[#FFF8E1] text-[#5c4300]')}>
      <TriangleAlert size={18} className="mt-0.5 shrink-0" /><div>{children}</div>
    </div>
  )
}
