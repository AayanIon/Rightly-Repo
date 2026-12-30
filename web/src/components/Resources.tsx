import { ArrowUpRight, FileCheck2, RotateCcw, Repeat } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { ARTICLES } from '../lib/content'
import { Badge, Container, Eyebrow, Reveal } from './ui'
import { useDialogs } from './Dialogs'

const THUMB: Record<string, LucideIcon> = { refund: RotateCcw, subscription: Repeat, file: FileCheck2 }

export function Resources() {
  const { openArticle } = useDialogs()
  return (
    <section id="resources" className="scroll-mt-20 border-t border-line bg-white py-20 sm:py-24">
      <Container>
        <Reveal><Eyebrow>Resources</Eyebrow><h2 className="mt-3 max-w-2xl text-4xl font-semibold leading-[1.05] tracking-[-0.035em] sm:text-5xl">Know your rights.<br />Before you need them.</h2></Reveal>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {ARTICLES.map((a, i) => {
            const Icon = THUMB[a.id]
            return (
              <Reveal key={a.id} delay={i * 90}>
                <button onClick={() => openArticle(a.id)} className="group flex h-full w-full flex-col overflow-hidden rounded-2xl border border-line bg-paper text-left transition duration-300 hover:-translate-y-1 hover:border-ink/30">
                  <div className="relative grid h-36 place-items-center bg-sage bg-[linear-gradient(rgba(23,25,21,.05)_1px,transparent_1px),linear-gradient(90deg,rgba(23,25,21,.05)_1px,transparent_1px)] [background-size:22px_22px]">
                    <Icon size={34} strokeWidth={1.4} className="text-ink/70 transition-transform duration-300 group-hover:scale-110" />
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <div className="flex items-center gap-2"><Badge tone="good">{a.label}</Badge><span className="text-xs text-muted">{a.minutes} min read</span></div>
                    <h3 className="mt-4 text-[1.12rem] font-semibold leading-snug tracking-tight">{a.title}</h3>
                    <span className="mt-auto inline-flex items-center gap-1 pt-6 text-sm font-semibold">Read guide <ArrowUpRight size={16} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" /></span>
                  </div>
                </button>
              </Reveal>
            )
          })}
        </div>
      </Container>
    </section>
  )
}
