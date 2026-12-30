export const cn = (...a: (string | false | null | undefined)[]) => a.filter(Boolean).join(' ')
export const inr = (n: number) => 'Rs ' + Math.round(n).toLocaleString('en-IN')

export function download(name: string, text: string, type = 'text/plain') {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([text], { type: type + ';charset=utf-8' }))
  a.download = name
  document.body.appendChild(a); a.click(); a.remove()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}

export async function copyText(t: string): Promise<boolean> {
  try { await navigator.clipboard.writeText(t); return true } catch {
    const ta = document.createElement('textarea'); ta.value = t; document.body.appendChild(ta); ta.select()
    const ok = document.execCommand('copy'); ta.remove(); return ok
  }
}

export function todayIso() {
  const t = new Date()
  return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`
}

// Tiny hash router: "#/" is the home page, "#/app" and "#/app/cases" are the workspace.
export function go(path: string) { window.location.hash = path }
export function scrollToSection(id: string) {
  const run = () => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  if (window.location.hash.startsWith('#/app')) { go('#/'); setTimeout(run, 80) } else run()
}
