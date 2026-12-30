import { ArrowUpRight, Landmark, PackageX, Repeat, RotateCcw, ShieldAlert, ShoppingBag } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { CATEGORIES } from '../lib/content'
import { Container, Eyebrow, Reveal } from './ui'
import { go } from '../lib/util'

const ICONS: Record<string, LucideIcon> = { shopping: ShoppingBag, refunds: RotateCcw, banking: Landmark, digital: Repeat, fraud: ShieldAlert, warranty: PackageX }

export function Categories() {
  const pick = (c: (typeof CATEGORIES)[number]) => { sessionStorage.setItem('cp_cat', JSON.stringify({ category: c.category, online: c.online })); go('#/app') }
  return (
    <section id="categories" className="scroll-mt-20 py-20 sm:py-24">
      <Container>
        <Reveal><Eyebrow>Explore rights</Eyebrow><h2 className="mt-3 max-w-2xl text-4xl font-semibold leading-[1.05] tracking-[-0.035em] sm:text-5xl">What brings you here today?</h2></Reveal>
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CATEGORIES.map((c, i) => {
            const Icon = ICONS[c.id]
            return (
              <Reveal key={c.id} delay={i * 60}>
                <button onClick={() => pick(c)} className="group flex h-full w-full flex-col rounded-2xl border border-line bg-white p-6 text-left transition duration-300 hover:-translate-y-1 hover:border-ink/30 hover:shadow-[0_18px_40px_-24px_rgba(23,25,21,.35)]">
                  <div className="flex items-start justify-between">
                    <span className="grid h-11 w-11 place-items-center rounded-xl bg-sage text-ink transition-colors duration-300 group-hover:bg-lime"><Icon size={20} strokeWidth={1.8} /></span>
                    <ArrowUpRight size={20} className="text-muted transition duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-ink" />
                  </div>
                  <h3 className="mt-8 text-[1.12rem] font-semibold tracking-tight">{c.title}</h3>
                  <p className="mt-1.5 text-[0.93rem] leading-relaxed text-soft">{c.blurb}</p>
                </button>
              </Reveal>
            )
          })}
        </div>
      </Container>
    </section>
  )
}
