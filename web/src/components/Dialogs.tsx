import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { ARTICLES, INFO_PAGES } from '../lib/content'
import { Badge, Dialog } from './ui'

interface Ctx { openInfo: (key: string) => void; openArticle: (id: string) => void }
const DialogCtx = createContext<Ctx>({ openInfo: () => {}, openArticle: () => {} })
export const useDialogs = () => useContext(DialogCtx)

export function DialogProvider({ children }: { children: ReactNode }) {
  const [info, setInfo] = useState<string | null>(null)
  const [art, setArt] = useState<string | null>(null)
  const openInfo = useCallback((k: string) => setInfo(k), [])
  const openArticle = useCallback((id: string) => setArt(id), [])
  const value = useMemo(() => ({ openInfo, openArticle }), [openInfo, openArticle])
  const page = info ? INFO_PAGES[info] : null
  const article = art ? ARTICLES.find(a => a.id === art) : null
  return (
    <DialogCtx.Provider value={value}>
      {children}
      <Dialog open={!!page} onClose={() => setInfo(null)} title={page?.title ?? ''}>
        <div className="space-y-4 text-[0.98rem] leading-relaxed text-soft">{page?.body.map((p, i) => <p key={i}>{p}</p>)}</div>
      </Dialog>
      <Dialog open={!!article} onClose={() => setArt(null)} title={article?.title ?? ''}>
        {article && (
          <div>
            <div className="mb-4 flex items-center gap-2"><Badge tone="good">{article.label}</Badge><span className="text-sm text-muted">{article.minutes} min read</span></div>
            <p className="mb-6 text-lg leading-relaxed text-ink">{article.intro}</p>
            <div className="space-y-5">
              {article.sections.map(s => (
                <section key={s.h}><h3 className="mb-1 text-base font-semibold">{s.h}</h3><p className="leading-relaxed text-soft">{s.p}</p></section>
              ))}
            </div>
            <p className="mt-6 border-t border-line pt-4 text-xs leading-relaxed text-muted">Sources: {article.sources}</p>
            <p className="mt-2 text-xs leading-relaxed text-muted">General information, not legal advice. Laws, fees and procedures change, so check the current rules.</p>
          </div>
        )}
      </Dialog>
    </DialogCtx.Provider>
  )
}
