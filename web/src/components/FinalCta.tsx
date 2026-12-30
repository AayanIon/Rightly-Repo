import { ArrowRight } from 'lucide-react'
import { Button, Container, Reveal } from './ui'
import { go } from '../lib/util'

export function FinalCta() {
  return (
    <section className="on-dark bg-night py-24 text-paper sm:py-32">
      <Container>
        <Reveal className="mx-auto max-w-3xl text-center">
          <h2 className="text-4xl font-semibold leading-[1.02] tracking-[-0.04em] sm:text-6xl">Your problem deserves an answer.</h2>
          <p className="mx-auto mt-6 max-w-xl text-lg text-white/60">Start with a question. Leave with a clearer path forward.</p>
          <div className="mt-9 flex flex-col items-center gap-4">
            <Button className="px-7 py-4 text-base" onClick={() => go('#/app')}>Get started <ArrowRight size={18} className="transition-transform group-hover:translate-x-0.5" /></Button>
            <p className="text-sm text-white/45">Free to explore. No legal jargon.</p>
          </div>
        </Reveal>
      </Container>
    </section>
  )
}
