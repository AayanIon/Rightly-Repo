import { useEffect, useState } from 'react'
import { Menu, X } from 'lucide-react'
import { BrandMark, Button } from './ui'
import { cn, go, scrollToSection } from '../lib/util'

const LINKS: [string, string][] = [['Explore rights', 'categories'], ['Legal assistance', 'features'], ['How it works', 'how'], ['Resources', 'resources']]

export function Nav() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8)
    on(); window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  const jump = (id: string) => { setOpen(false); scrollToSection(id) }
  return (
    <header className={cn('sticky top-0 z-50 transition-all duration-300', scrolled || open ? 'border-b border-line bg-paper/80 backdrop-blur-xl' : 'border-b border-transparent bg-transparent')}>
      <nav aria-label="Main" className="mx-auto flex h-16 w-full max-w-[1180px] items-center justify-between px-5 sm:px-8">
        <a href="#/" onClick={e => { e.preventDefault(); setOpen(false); go('#/'); window.scrollTo({ top: 0, behavior: 'smooth' }) }} className="flex items-center gap-2.5 font-semibold tracking-tight">
          <BrandMark className="h-8 w-8" /><span className="text-[1.05rem]">Rightly</span>
        </a>
        <ul className="hidden items-center gap-1 md:flex">
          {LINKS.map(([label, id]) => (
            <li key={id}><button onClick={() => jump(id)} className="rounded-lg px-3.5 py-2 text-[0.92rem] font-medium text-soft transition-colors hover:bg-ink/5 hover:text-ink">{label}</button></li>
          ))}
        </ul>
        <div className="hidden items-center gap-2 md:flex">
          <Button variant="ghost" className="px-4 py-2.5" onClick={() => go('#/app/cases')}>My cases</Button>
          <Button className="px-4 py-2.5" onClick={() => go('#/app')}>Get legal help</Button>
        </div>
        <button className="rounded-lg p-2 md:hidden" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onClick={() => setOpen(o => !o)}>{open ? <X /> : <Menu />}</button>
      </nav>
      {open && (
        <div className="pop border-t border-line px-5 pb-5 pt-2 md:hidden">
          <ul className="flex flex-col">{LINKS.map(([label, id]) => <li key={id}><button onClick={() => jump(id)} className="w-full py-3 text-left text-base font-medium">{label}</button></li>)}</ul>
          <div className="mt-3 flex gap-2"><Button variant="outline" className="flex-1" onClick={() => { setOpen(false); go('#/app/cases') }}>My cases</Button><Button className="flex-1" onClick={() => { setOpen(false); go('#/app') }}>Get legal help</Button></div>
        </div>
      )}
    </header>
  )
}
