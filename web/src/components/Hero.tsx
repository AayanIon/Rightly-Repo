import { useState } from 'react'
import type { FormEvent } from 'react'
import { ArrowRight, BookOpen, FolderCheck, Route, SendHorizontal } from 'lucide-react'
import { BrandMark, Button, Container, Eyebrow } from './ui'
import { cn, go, scrollToSection } from '../lib/util'

// DEMO DATA: the conversation below is a fixed sample. Typing in the box at the bottom opens the real assistant.
const TABS = [
  { icon: BookOpen, title: 'Understand your rights', body: 'If you paid for a service that was never delivered, you can generally ask for a refund. Consumer law protects people who pay for services for personal use.' },
  { icon: FolderCheck, title: 'Gather evidence', body: 'Collect the charge record or invoice, proof of payment, any messages with the company, and a screenshot of what was promised.' },
  { icon: Route, title: 'Take the next step', body: 'Write to the company first. For an online business, use its grievance officer, then the free National Consumer Helpline (1915). If it is still unresolved, you can file a complaint within two years.' },
]

export function Hero() {
  const [tab, setTab] = useState(0)
  const [text, setText] = useState('')
  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (text.trim()) sessionStorage.setItem('cp_story', text.trim())
    go('#/app')
  }
  return (
    <section className="relative overflow-hidden pb-20 pt-10 sm:pt-16 lg:pb-28">
      <Container className="grid items-center gap-14 lg:grid-cols-[1.05fr_0.95fr]">
        <div>
          <Eyebrow>Legal support. Without the complexity.</Eyebrow>
          <h1 className="mt-5 text-[clamp(2.9rem,7.4vw,5.6rem)] font-semibold leading-[0.96] tracking-[-0.045em]">
            Your rights.<br />
            <span className="bg-[linear-gradient(transparent_62%,#C6F36B_62%)] px-1 -mx-1">Without the runaround.</span>
          </h1>
          <p className="mt-7 max-w-[34rem] text-lg leading-relaxed text-soft">
            Understand your rights, navigate consumer disputes, and find the right path forward. Legal help should be accessible to everyone.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Button className="px-6 py-3.5 text-base" onClick={() => go('#/app')}>Get legal help <ArrowRight size={18} className="transition-transform group-hover:translate-x-0.5" /></Button>
            <Button variant="outline" className="px-6 py-3.5 text-base" onClick={() => scrollToSection('categories')}>Explore your rights</Button>
          </div>
          <p className="mt-6 text-sm text-muted">Clear information. Practical guidance. More confident decisions.</p>
        </div>

        <div className="relative">
          <div className="rounded-[1.6rem] border border-line bg-white shadow-[0_30px_80px_-30px_rgba(23,25,21,.25)]">
            <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
              <div className="flex items-center gap-2.5"><BrandMark className="h-6 w-6" /><span className="text-sm font-semibold">Assistant</span></div>
              <span className="rounded-full bg-ink/5 px-2.5 py-1 text-[0.7rem] font-semibold text-soft">Sample conversation</span>
            </div>
            <div className="space-y-4 px-5 py-5">
              <div className="ml-auto max-w-[85%] rounded-2xl rounded-br-md bg-ink px-4 py-3 text-[0.93rem] leading-snug text-paper">I&rsquo;ve been charged for a service I never received. What can I do?</div>
              <div className="flex gap-3">
                <BrandMark className="mt-1 h-6 w-6 shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="text-[0.93rem] leading-relaxed text-ink">This is usually treated as a <b>deficiency in service</b> or an unfair trade practice. You can ask for a refund, and if the company refuses you have several free ways to escalate.</p>
                  <span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-sage px-2.5 py-1 text-[0.7rem] font-semibold text-[#2f4a12]"><span className="pulse-dot h-1.5 w-1.5 rounded-full bg-[#5c9a1a]" />Guidance generated</span>
                </div>
              </div>
              <div role="tablist" aria-label="Guidance" className="grid grid-cols-3 gap-2">
                {TABS.map((t, i) => (
                  <button key={t.title} role="tab" aria-selected={tab === i} onClick={() => setTab(i)}
                    className={cn('rounded-xl border p-3 text-left transition duration-200', tab === i ? 'border-ink bg-ink text-paper' : 'border-line bg-paper hover:border-ink/40')}>
                    <t.icon size={17} className={tab === i ? 'text-lime' : 'text-soft'} />
                    <span className="mt-2 block text-[0.78rem] font-semibold leading-tight">{t.title}</span>
                  </button>
                ))}
              </div>
              <p key={tab} role="tabpanel" aria-live="polite" className="pop rounded-xl bg-paper px-4 py-3 text-[0.88rem] leading-relaxed text-soft">{TABS[tab].body}</p>
            </div>
            <form onSubmit={submit} className="flex items-center gap-2 border-t border-line p-3">
              <label htmlFor="hero-q" className="sr-only">Describe your own situation</label>
              <input id="hero-q" value={text} onChange={e => setText(e.target.value)} placeholder="Describe your own situation..." className="min-w-0 flex-1 rounded-xl bg-paper px-4 py-3 text-[0.93rem] outline-none placeholder:text-muted focus:ring-2 focus:ring-ink/20" />
              <button type="submit" aria-label="Open the assistant" className="rounded-xl bg-lime p-3 transition hover:brightness-95 active:scale-95"><SendHorizontal size={18} /></button>
            </form>
          </div>
        </div>
      </Container>
    </section>
  )
}
