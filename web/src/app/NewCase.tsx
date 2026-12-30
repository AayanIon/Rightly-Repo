import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { ArrowRight, Check, Loader2, Sparkles } from 'lucide-react'
import { analyze, extractFacts } from '../lib/api'
import { saveCase, uid } from '../lib/store'
import type { Facts, Info, Result } from '../lib/types'
import { cn, go, todayIso } from '../lib/util'
import { Button, Card } from '../components/ui'
import { CasePlan } from './CasePlan'

const blank = (): Facts => ({ category: 'defective_product', purpose: 'personal', product: '', seller: '', seller_address: '', issue: '', purchase_date: '', problem_date: '', complaint_date: '',
  name: '', city: '', online: false, complained_to_seller: false, amount_paid: null, claim_amount: null, evidence: {}, story: '', polish: false })

const inputCls = 'w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-[0.95rem] outline-none transition placeholder:text-muted focus:border-ink focus:ring-2 focus:ring-ink/10'

function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className="block"><span className="mb-1.5 block text-[0.8rem] font-medium text-soft">{label}</span>{children}</label>
}
function Check1({ id, checked, onChange, children }: { id: string; checked: boolean; onChange: (v: boolean) => void; children: ReactNode }) {
  return (
    <label htmlFor={id} className={cn('flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 text-[0.92rem] transition', checked ? 'border-ink bg-white' : 'border-line bg-white/60 hover:border-ink/40')}>
      <input id={id} type="checkbox" checked={checked} onChange={e => onChange(e.target.checked)} className="peer sr-only" />
      <span aria-hidden className={cn('mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-md border transition peer-focus-visible:ring-2 peer-focus-visible:ring-ink', checked ? 'border-ink bg-lime' : 'border-ink/30 bg-white')}>{checked && <Check size={13} strokeWidth={3} />}</span>
      <span>{children}</span>
    </label>
  )
}

function merge(base: Facts, p: Partial<Facts>, info: Info): Facts {
  const f = { ...base }
  const strKeys = ['purpose', 'product', 'seller', 'issue', 'purchase_date', 'problem_date', 'complaint_date'] as const
  for (const k of strKeys) { const v = p[k]; if (typeof v === 'string' && v) f[k] = v }
  if (typeof p.category === 'string' && info.categories.some(c => c.key === p.category)) f.category = p.category
  if (typeof p.amount_paid === 'number' && p.amount_paid > 0) f.amount_paid = p.amount_paid
  if (typeof p.claim_amount === 'number' && p.claim_amount > 0) f.claim_amount = p.claim_amount
  if (typeof p.online === 'boolean') f.online = p.online
  if (typeof p.complained_to_seller === 'boolean') f.complained_to_seller = p.complained_to_seller
  if (p.evidence && typeof p.evidence === 'object') f.evidence = { ...f.evidence, ...Object.fromEntries(Object.entries(p.evidence).filter(([, v]) => typeof v === 'boolean')) }
  return f
}

const STEPS = ['Your story', 'Details', 'Evidence', 'Your plan']

export function NewCase({ info }: { info: Info }) {
  const [step, setStep] = useState(1)
  const [f, setF] = useState<Facts>(blank)
  const [result, setResult] = useState<Result | null>(null)
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState<{ kind: 'err' | 'info'; text: string } | null>(null)
  const set = <K extends keyof Facts>(k: K, v: Facts[K]) => setF(s => ({ ...s, [k]: v }))
  const today = todayIso()

  // arrive from the landing page: a category card or the hero box
  useEffect(() => {
    const story = sessionStorage.getItem('cp_story'), cat = sessionStorage.getItem('cp_cat')
    sessionStorage.removeItem('cp_story'); sessionStorage.removeItem('cp_cat')
    setF(s => {
      let n = s
      if (story) n = { ...n, story }
      if (cat) { try { const c = JSON.parse(cat) as { category: string; online: boolean }; n = { ...n, category: c.category, online: c.online } } catch { /* ignore */ } }
      return n
    })
  }, [])

  const readStory = async () => {
    if (f.story.trim().length < 15) return setMsg({ kind: 'err', text: 'Please write a few sentences about what happened first.' })
    setBusy(true); setMsg(null)
    try {
      const p = await extractFacts(f.story.trim())
      setF(s => merge(s, p, info)); setStep(2)
      setMsg({ kind: 'info', text: 'I filled this in from your story. The AI can misread things, so please check every field, especially amounts and dates.' })
    } catch (e) { setMsg({ kind: 'err', text: (e as Error).message }) }
    setBusy(false)
  }

  const build = async () => {
    setBusy(true); setMsg(null)
    try { setResult(await analyze({ ...f, story: f.story.trim() })); setStep(4); window.scrollTo({ top: 0, behavior: 'smooth' }) }
    catch (e) { setMsg({ kind: 'err', text: (e as Error).message }); setStep(2) }
    setBusy(false)
  }

  const save = () => {
    if (!result) return
    const id = uid(), now = new Date().toISOString()
    saveCase({ id, title: `${f.product || result.category_label}${f.seller ? ' · ' + f.seller : ''}`, createdAt: now, updatedAt: now, facts: f, result, done: {}, notes: '', files: [] })
    go('#/app/cases/' + id)
  }

  const Msg = () => msg && <p role={msg.kind === 'err' ? 'alert' : 'status'} className={cn('mt-4 rounded-xl border px-4 py-3 text-sm', msg.kind === 'err' ? 'border-[#f1b5ae] bg-[#FFF1EF] text-[#7a1b11]' : 'border-line bg-sage text-[#2f4a12]')}>{msg.text}</p>

  return (
    <div>
      <ol className="mb-8 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm" aria-label="Progress">
        {STEPS.map((s, i) => (
          <li key={s} className="flex items-center gap-3" aria-current={step === i + 1 ? 'step' : undefined}>
            <span className={cn('grid h-6 w-6 place-items-center rounded-full text-xs font-bold', step > i + 1 ? 'bg-lime' : step === i + 1 ? 'bg-ink text-paper' : 'border border-line text-muted')}>{step > i + 1 ? <Check size={13} strokeWidth={3} /> : i + 1}</span>
            <span className={step === i + 1 ? 'font-semibold' : 'text-muted'}>{s}</span>
            {i < 3 && <span className="hidden h-px w-8 bg-line sm:block" />}
          </li>
        ))}
      </ol>

      {step === 1 && (
        <Card className="p-6 sm:p-8">
          <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">Tell us what happened.</h2>
          <p className="mt-2 max-w-xl text-soft">Write it in your own words: what you bought, when, how much you paid, and what went wrong. We will turn it into a case file.</p>
          <label htmlFor="story" className="sr-only">Your story</label>
          <textarea id="story" value={f.story} onChange={e => set('story', e.target.value)} maxLength={4000} rows={7} className={cn(inputCls, 'mt-5 resize-y')}
            placeholder="e.g. I bought a Samsung phone online for Rs 28,000 on 12 October. The screen stopped working after two weeks and the seller refuses a refund. I have the invoice and chat screenshots." />
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <Button disabled={busy || !info.ai_enabled} onClick={readStory}>{busy ? <Loader2 size={17} className="animate-spin" /> : <Sparkles size={17} />}Read my story</Button>
            <Button variant="outline" onClick={() => { setMsg(null); setStep(2) }}>I&rsquo;ll fill the form myself <ArrowRight size={16} /></Button>
          </div>
          {!info.ai_enabled && <p className="mt-3 text-sm text-muted">The AI reader is switched off on this server (no API key). You can still fill in the form: the rules engine does not need AI.</p>}
          <Msg />
        </Card>
      )}

      {step === 2 && (
        <Card className="p-6 sm:p-8">
          <h2 className="text-2xl font-semibold tracking-tight">Check the details</h2>
          <Msg />
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <Field label="What went wrong?"><select className={inputCls} value={f.category} onChange={e => set('category', e.target.value)}>{info.categories.map(c => <option key={c.key} value={c.key}>{c.label}</option>)}</select></Field>
            <Field label="You bought it for"><select className={inputCls} value={f.purpose} onChange={e => set('purpose', e.target.value)}><option value="personal">My own or my family&rsquo;s use</option><option value="livelihood">Only to earn my own livelihood (self-employment)</option><option value="business">Resale or business use</option></select></Field>
            <Field label="What did you buy or book?"><input className={inputCls} value={f.product} onChange={e => set('product', e.target.value)} placeholder="e.g. Samsung Galaxy phone" /></Field>
            <Field label="Seller or company"><input className={inputCls} value={f.seller} onChange={e => set('seller', e.target.value)} placeholder="e.g. ABC Mobiles" /></Field>
            <Field label="Amount you paid (Rs)"><input className={inputCls} type="number" min={0} step="any" value={f.amount_paid ?? ''} onChange={e => set('amount_paid', e.target.value === '' ? null : Number(e.target.value))} /></Field>
            <Field label="Amount you want back (Rs, optional)"><input className={inputCls} type="number" min={0} step="any" value={f.claim_amount ?? ''} onChange={e => set('claim_amount', e.target.value === '' ? null : Number(e.target.value))} placeholder="Blank means the amount paid" /></Field>
            <Field label="Date you paid"><input className={inputCls} type="date" max={today} value={f.purchase_date} onChange={e => set('purchase_date', e.target.value)} /></Field>
            <Field label="Date the problem started (blank = same day)"><input className={inputCls} type="date" max={today} value={f.problem_date} onChange={e => set('problem_date', e.target.value)} /></Field>
          </div>
          <div className="mt-4"><Field label="What went wrong, in one sentence"><input className={inputCls} maxLength={300} value={f.issue} onChange={e => set('issue', e.target.value)} placeholder="e.g. The screen stopped working after two weeks and they refuse a refund" /></Field></div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <Check1 id="online" checked={f.online} onChange={v => set('online', v)}>I bought it online (website, app or marketplace)</Check1>
            <Check1 id="complained" checked={f.complained_to_seller} onChange={v => set('complained_to_seller', v)}>I have already complained to the seller</Check1>
          </div>
          {f.complained_to_seller && <div className="pop mt-4 max-w-xs"><Field label="Date you first complained"><input className={inputCls} type="date" max={today} value={f.complaint_date} onChange={e => set('complaint_date', e.target.value)} /></Field></div>}
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field label="Your name (for the drafts)"><input className={inputCls} value={f.name} onChange={e => set('name', e.target.value)} /></Field>
            <Field label="Your city (for the drafts)"><input className={inputCls} value={f.city} onChange={e => set('city', e.target.value)} /></Field>
          </div>
          <div className="mt-4"><Field label="Seller's address (optional)"><input className={inputCls} value={f.seller_address} onChange={e => set('seller_address', e.target.value)} /></Field></div>
          <div className="mt-6 flex gap-3"><Button variant="outline" onClick={() => setStep(1)}>Back</Button><Button onClick={() => { setMsg(null); setStep(3) }}>Next: evidence <ArrowRight size={16} /></Button></div>
        </Card>
      )}

      {step === 3 && (
        <Card className="p-6 sm:p-8">
          <h2 className="text-2xl font-semibold tracking-tight">What proof do you already have?</h2>
          <p className="mt-1 text-soft">Tick what you have. We will tell you what is missing and how to get it.</p>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {info.evidence_items.map(e => <Check1 key={e.key} id={'ev_' + e.key} checked={!!f.evidence[e.key]} onChange={v => setF(s => ({ ...s, evidence: { ...s.evidence, [e.key]: v } }))}>{e.label}</Check1>)}
          </div>
          <div className="mt-4"><Check1 id="polish" checked={f.polish && info.ai_enabled} onChange={v => info.ai_enabled && set('polish', v)}>Use AI to polish the wording of the facts in my drafts <span className="text-muted">({info.ai_enabled ? 'legal decisions never use AI' : 'AI is off on this server'})</span></Check1></div>
          <Msg />
          <div className="mt-6 flex gap-3"><Button variant="outline" onClick={() => setStep(2)}>Back</Button><Button disabled={busy} onClick={build}>{busy ? <Loader2 size={17} className="animate-spin" /> : null}Build my case plan</Button></div>
        </Card>
      )}

      {step === 4 && result && (
        <div>
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">Your case plan</h2>
            <div className="flex gap-2"><Button variant="outline" onClick={() => setStep(2)}>Edit answers</Button><Button onClick={save}>Save to My cases</Button></div>
          </div>
          <CasePlan result={result} facts={f} />
        </div>
      )}
    </div>
  )
}
