import { BrandMark, Container } from './ui'
import { useDialogs } from './Dialogs'
import { go, scrollToSection } from '../lib/util'

function Col({ title, items }: { title: string; items: [string, () => void][] }) {
  return (
    <div>
      <h3 className="text-sm font-semibold">{title}</h3>
      <ul className="mt-4 space-y-2.5">{items.map(([l, f]) => <li key={l}><button onClick={f} className="text-[0.92rem] text-soft transition-colors hover:text-ink">{l}</button></li>)}</ul>
    </div>
  )
}

export function Footer() {
  const { openInfo, openArticle } = useDialogs()
  return (
    <footer className="border-t border-line bg-paper pb-10 pt-16">
      <Container>
        <div className="grid gap-12 md:grid-cols-[1.4fr_repeat(4,1fr)]">
          <div>
            <div className="flex items-center gap-2.5 font-semibold"><BrandMark className="h-8 w-8" />Rightly</div>
            <p className="mt-4 max-w-xs text-[0.9rem] leading-relaxed text-soft">Consumer dispute guidance for people in India: rights, deadlines, fees and drafts in one place.</p>
          </div>
          <Col title="Platform" items={[['Get legal help', () => go('#/app')], ['My cases', () => go('#/app/cases')], ['How it works', () => scrollToSection('how')]]} />
          <Col title="Legal resources" items={[['Refund guide', () => openArticle('refund')], ['Subscription guide', () => openArticle('subscription')], ['Filing guide', () => openArticle('file')]]} />
          <Col title="About us" items={[['About Rightly', () => openInfo('about')], ['Contact', () => openInfo('contact')]]} />
          <Col title="Legal" items={[['Privacy policy', () => openInfo('privacy')], ['Terms of service', () => openInfo('terms')], ['Disclaimer', () => openInfo('disclaimer')]]} />
        </div>
        <p className="mt-14 max-w-3xl border-t border-line pt-6 text-xs leading-relaxed text-muted">
          Rightly provides legal information and organisation tools. It is not a substitute for individualised legal advice from a qualified lawyer, and no lawyer-client relationship is created by using it. Laws, fees and procedures change, so check every figure and draft before relying on it. Sample organisations shown in the directory are fictional unless marked as real.
        </p>
      </Container>
    </footer>
  )
}
