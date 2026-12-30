import { Container, Eyebrow, Reveal } from './ui'

const STEPS = [
  { n: '01', t: 'Tell us what happened.', d: 'Explain the issue in simple language. Write it in your own words or fill in a short form.' },
  { n: '02', t: 'Understand your rights.', d: 'Receive relevant legal information and practical guidance: whether you are covered, how long you have, and where to file.' },
  { n: '03', t: 'Decide what to do next.', d: 'Explore possible actions and available complaint channels, with ready-to-send drafts and dates for your calendar.' },
]

export function HowItWorks() {
  return (
    <section id="how" className="scroll-mt-20 border-y border-line bg-white py-20 sm:py-24">
      <Container>
        <Reveal><Eyebrow>How it works</Eyebrow><h2 className="mt-3 text-4xl font-semibold leading-[1.05] tracking-[-0.035em] sm:text-5xl">From confusion to clarity.</h2></Reveal>
        <div className="relative mt-14 grid gap-12 md:grid-cols-3 md:gap-8">
          <div aria-hidden className="absolute left-0 right-0 top-[1.55rem] hidden border-t border-line md:block" />
          {STEPS.map((s, i) => (
            <Reveal key={s.n} delay={i * 110} className="relative">
              <span className="relative z-10 inline-block bg-white pr-4 text-5xl font-semibold tracking-[-0.05em] text-ink">{s.n}</span>
              <h3 className="mt-6 text-xl font-semibold tracking-tight">{s.t}</h3>
              <p className="mt-2 max-w-[22rem] leading-relaxed text-soft">{s.d}</p>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  )
}
