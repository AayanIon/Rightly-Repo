import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { useEffect, useRef } from 'react'
import { X } from 'lucide-react'
import { useReveal } from '../hooks/useReveal'
import { cn } from '../lib/util'

export function Reveal({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const ref = useReveal<HTMLDivElement>()
  return <div ref={ref} className={cn('reveal', className)} style={{ transitionDelay: `${delay}ms` }}>{children}</div>
}

export function Container({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn('mx-auto w-full max-w-[1180px] px-5 sm:px-8', className)}>{children}</div>
}

export function Eyebrow({ children, dark }: { children: ReactNode; dark?: boolean }) {
  return <p className={cn('text-[0.72rem] font-semibold uppercase tracking-[0.16em]', dark ? 'text-lime' : 'text-soft')}>{children}</p>
}

type Variant = 'lime' | 'ink' | 'ghost' | 'outline' | 'outlineDark'
const VARIANTS: Record<Variant, string> = {
  lime: 'bg-lime text-ink hover:brightness-95 shadow-[0_1px_0_rgba(0,0,0,.08)]',
  ink: 'bg-ink text-paper hover:bg-black',
  ghost: 'text-ink hover:bg-ink/5',
  outline: 'border border-line bg-white text-ink hover:border-ink/40',
  outlineDark: 'border border-white/20 text-white hover:border-white/50',
}
export function Button({ variant = 'lime', className, children, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return (
    <button {...rest} className={cn('group inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-[0.95rem] font-semibold transition duration-200 active:scale-[.98] disabled:cursor-not-allowed disabled:opacity-50', VARIANTS[variant], className)}>
      {children}
    </button>
  )
}

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn('rounded-2xl border border-line bg-white p-6', className)}>{children}</div>
}

export function Badge({ children, tone = 'neutral' }: { children: ReactNode; tone?: 'neutral' | 'good' | 'warn' | 'bad' | 'dark' }) {
  const t = { neutral: 'bg-ink/5 text-soft', good: 'bg-sage text-[#2f4a12]', warn: 'bg-[#FFF1C9] text-[#6b4a00]', bad: 'bg-[#FFE0DC] text-[#8a1f12]', dark: 'bg-white/10 text-white/80' }[tone]
  return <span className={cn('inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[0.72rem] font-semibold', t)}>{children}</span>
}

export function BrandMark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="8" fill="#111310" /><path d="M9 21 L23 9 L19 24 L15 18 Z" fill="#C6F36B" /></svg>
  )
}

// Accessible dialog: Esc closes, focus moves inside, backdrop click closes.
export function Dialog({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  const closeRef = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (!open) return
    closeRef.current?.focus()
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = prev }
  }, [open, onClose])
  if (!open) return null
  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-night/60 p-0 backdrop-blur-sm sm:items-center sm:p-6" onMouseDown={e => { if (e.target === e.currentTarget) onClose() }}>
      <div role="dialog" aria-modal="true" aria-label={title} className="pop max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-t-3xl bg-paper p-6 sm:rounded-3xl sm:p-9">
        <div className="mb-4 flex items-start justify-between gap-4">
          <h2 className="text-2xl font-semibold tracking-tight">{title}</h2>
          <button ref={closeRef} onClick={onClose} aria-label="Close" className="rounded-lg p-2 text-soft hover:bg-ink/5"><X size={20} /></button>
        </div>
        {children}
      </div>
    </div>
  )
}
