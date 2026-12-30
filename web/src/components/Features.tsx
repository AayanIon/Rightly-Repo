import { Check, FileText, MessagesSquare, FolderKanban } from 'lucide-react'
import { Container, Eyebrow, Reveal } from './ui'
import { go } from '../lib/util'
import { Button } from './ui'

// All three mock-ups use DEMO DATA, and say so. The real versions are in the workspace.
function Frame({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-[#171a16] p-4">
      <div className="mb-3 flex items-center justify-between"><span className="text-xs font-semibold text-white/80">{title}</span><span className="text-[0.65rem] font-medium uppercase tracking-wider text-white/35">Sample data</span></div>
      {children}
    </div>
  )
}

function AssistantMock() {
  return (
    <Frame title="Assistant">
      <div className="space-y-2.5 text-[0.8rem] leading-snug">
        <div className="ml-auto w-fit max-w-[88%] rounded-xl rounded-br-sm bg-white/10 px-3 py-2 text-white/90">The seller says no refund after 7 days.</div>
        <div className="max-w-[92%] rounded-xl rounded-bl-sm bg-white/5 px-3 py-2 text-white/70">A written policy does not override your consumer rights. You have two years to file.</div>
        <div className="flex flex-wrap gap-1.5 pt-1">{['Check deadline', 'Find the right forum', 'Draft a notice'].map(c => <span key={c} className="rounded-full border border-white/15 px-2.5 py-1 text-[0.7rem] text-white/70">{c}</span>)}</div>
      </div>
    </Frame>
  )
}

function BuilderMock() {
  return (
    <Frame title="Complaint builder">
      <div className="mb-3 flex items-center gap-2 text-[0.7rem]">
        {['Details', 'Evidence', 'Review'].map((s, i) => (
          <div key={s} className="flex items-center gap-2"><span className={`grid h-5 w-5 place-items-center rounded-full text-[0.62rem] font-bold ${i < 2 ? 'bg-lime text-ink' : 'border border-white/25 text-white/50'}`}>{i < 2 ? <Check size={11} /> : 3}</span><span className={i < 2 ? 'text-white/80' : 'text-white/40'}>{s}</span>{i < 2 && <span className="h-px w-5 bg-white/20" />}</div>
        ))}
      </div>
      <div className="space-y-1.5 rounded-xl bg-white/5 p-3 text-[0.72rem] text-white/65">
        <div className="flex justify-between"><span>Amount paid</span><span className="text-white/90">Rs 28,000</span></div>
        <div className="flex justify-between"><span>Where to file</span><span className="text-white/90">District Commission</span></div>
        <div className="flex justify-between"><span>Filing fee</span><span className="text-white/90">Nil</span></div>
      </div>
      <div className="mt-2.5 flex items-center gap-2 rounded-xl border border-lime/30 bg-lime/10 px-3 py-2 text-[0.72rem] text-lime"><FileText size={14} />Legal notice draft ready</div>
    </Frame>
  )
}

function TrackerMock() {
  const rows = [['Phone refund', '412 days left', 'bg-lime/15 text-lime'], ['Gym membership', '24 days left', 'bg-[#f0b429]/15 text-[#f0b429]'], ['Flight cancellation', 'Plan updated', 'bg-white/10 text-white/60']]
  return (
    <Frame title="My cases">
      <div className="space-y-2">
        {rows.map(([t, s, c]) => (
          <div key={t} className="flex items-center justify-between rounded-xl bg-white/5 px-3 py-2.5 text-[0.76rem]"><span className="text-white/85">{t}</span><span className={`rounded-full px-2 py-0.5 text-[0.65rem] font-semibold ${c}`}>{s}</span></div>
        ))}
      </div>
      <div className="mt-2.5 flex items-center gap-2 text-[0.7rem] text-white/55"><span className="grid h-4 w-4 place-items-center rounded bg-lime text-ink"><Check size={10} /></span>Send legal notice<span className="ml-auto">3 of 6 steps done</span></div>
    </Frame>
  )
}

const ITEMS = [
  { id: 'A', icon: MessagesSquare, name: 'AI legal assistant', d: 'Describe what happened in your own words. The assistant reads your story and fills in a case file. The deadline, forum and fee are then worked out by transparent rules, not guessed.', mock: <AssistantMock /> },
  { id: 'B', icon: FileText, name: 'Complaint builder', d: 'A guided workflow that structures your complaint and generates drafts: a message to the seller, a legal notice and a complaint for the Commission.', mock: <BuilderMock /> },
  { id: 'C', icon: FolderKanban, name: 'Case tracker', d: 'Keep your disputes in one place. See live deadlines, tick off steps, log your evidence and add key dates to your calendar.', mock: <TrackerMock /> },
]

export function Features() {
  return (
    <section id="features" className="on-dark scroll-mt-20 bg-night py-20 text-paper sm:py-28">
      <Container>
        <Reveal>
          <Eyebrow dark>Legal assistance</Eyebrow>
          <h2 className="mt-3 text-4xl font-semibold leading-[1.02] tracking-[-0.04em] sm:text-6xl">Legal guidance.<br /><span className="text-white/45">Built around you.</span></h2>
        </Reveal>
        <div className="mt-14 grid gap-5 lg:grid-cols-3">
          {ITEMS.map((it, i) => (
            <Reveal key={it.id} delay={i * 100}>
              <div className="flex h-full flex-col rounded-3xl border border-white/10 bg-white/[0.03] p-6">
                <div className="flex items-center gap-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-lime"><it.icon size={16} />{it.id}. {it.name}</div>
                <p className="mt-3 flex-1 text-[0.95rem] leading-relaxed text-white/65">{it.d}</p>
                <div className="mt-6">{it.mock}</div>
              </div>
            </Reveal>
          ))}
        </div>
        <Reveal className="mt-10"><Button onClick={() => go('#/app')}>Try it with your own case</Button></Reveal>
      </Container>
    </section>
  )
}
