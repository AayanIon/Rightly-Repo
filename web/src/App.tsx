import { useEffect, useState } from 'react'
import { Workspace } from './app/Workspace'
import { DialogProvider } from './components/Dialogs'
import { Footer } from './components/Footer'
import { Landing } from './components/Landing'
import { Nav } from './components/Nav'

function useRoute() {
  const read = () => window.location.hash.replace(/^#/, '') || '/'
  const [route, setRoute] = useState(read)
  useEffect(() => {
    const on = () => { setRoute(read()); window.scrollTo({ top: 0 }) }
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  return route
}

export default function App() {
  const route = useRoute()
  return (
    <DialogProvider>
      <a href="#main" onClick={e => { e.preventDefault(); document.getElementById('main')?.focus() }} className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-lg focus:bg-ink focus:px-4 focus:py-2 focus:text-paper">Skip to content</a>
      <Nav />
      <main id="main" tabIndex={-1} className="outline-none">{route.startsWith('/app') ? <Workspace route={route} /> : <Landing />}</main>
      <Footer />
    </DialogProvider>
  )
}
