import { BookText, Info, Lock, Link2 } from 'lucide-react'
import { Container, Eyebrow, Reveal } from './ui'

const POINTS = [
  { icon: BookText, t: 'Plain-language explanations', d: 'Every result is written so that you can read it without a law degree.' },
  { icon: Link2, t: 'Transparent information sources', d: 'Each answer has a "Why this answer?" panel that shows the rule, the working and the source it relies on.' },
  { icon: Lock, t: 'Documents stay with you', d: 'Your cases are saved only in your own browser. Attached files are not uploaded. If the AI helper is on, only the text of your story is sent to the AI provider.' },
  { icon: Info, t: 'Information, not advice', d: 'Rightly explains the rules and organises your paperwork. It does not replace a lawyer.' },
]

export function Trust() {
  return (
    <section id="trust" className="scroll-mt-20 py-20 sm:py-24">
      <Container>
        <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr]">
          <Reveal>
            <Eyebrow>Trust</Eyebrow>
            <h2 className="mt-3 text-4xl font-semibold leading-[1.05] tracking-[-0.035em] sm:text-5xl">Know where you stand.</h2>
            <div className="mt-8 grid grid-cols-2 overflow-hidden rounded-2xl border border-line bg-white text-sm">
              <div className="border-r border-line p-5"><p className="font-semibold">Rightly can</p><ul className="mt-3 space-y-2 text-soft"><li>Explain the rules</li><li>Calculate dates and fees</li><li>Draft documents for you to check</li><li>Point to free help</li></ul></div>
              <div className="bg-paper p-5"><p className="font-semibold">Rightly cannot</p><ul className="mt-3 space-y-2 text-soft"><li>Give individual legal advice</li><li>Represent you</li><li>Promise an outcome</li><li>File on your behalf</li></ul></div>
            </div>
          </Reveal>
          <div className="grid gap-4 sm:grid-cols-2">
            {POINTS.map((p, i) => (
              <Reveal key={p.t} delay={i * 80}>
                <div className="h-full rounded-2xl border border-line bg-white p-6">
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-sage"><p.icon size={19} strokeWidth={1.8} /></span>
                  <h3 className="mt-5 font-semibold tracking-tight">{p.t}</h3>
                  <p className="mt-1.5 text-[0.92rem] leading-relaxed text-soft">{p.d}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </Container>
    </section>
  )
}
