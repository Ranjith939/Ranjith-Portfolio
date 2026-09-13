import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useState } from 'react'
import { CommandPalette } from './components/CommandPalette'
import { Cursor } from './components/Cursor'
import { Footer } from './components/Footer'
import { Loader } from './components/Loader'
import { Nav } from './components/Nav'
import { TransitionOverlay } from './components/TransitionOverlay'
import { useReducedMotion } from './hooks/useReducedMotion'
import { Home } from './sections/Home'
import { projectById } from './data/projects'
import { scrollToId, takePendingSection, useRoute } from './utils/router'
import { initScroll, ScrollTrigger } from './utils/scroll'

const CaseStudy = lazy(() => import('./projects/CaseStudy'))

export default function App() {
  const route = useRoute()
  const reduced = useReducedMotion()
  const [booted, setBooted] = useState(false)
  const onBooted = useCallback(() => setBooted(true), [])

  useEffect(() => initScroll(reduced), [reduced])

  useEffect(() => {
    history.scrollRestoration = 'manual'
  }, [])

  // On every route change: jump to top (or the requested home section) and re-measure scroll triggers.
  const key = route.name === 'project' ? route.id : 'home'
  useLayoutEffect(() => {
    scrollToId('top', true)
    const section = takePendingSection()
    const t = setTimeout(() => {
      ScrollTrigger.refresh()
      if (section) scrollToId(section, true)
    }, 60)
    document.title =
      route.name === 'project' ? `${projectById[route.id].title} — Ranjith` : 'Ranjith — Systems where software meets the real world'
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])

  return (
    <>
      <a
        href="#main"
        onClick={(e) => {
          e.preventDefault()
          const m = document.getElementById('main')!
          m.setAttribute('tabindex', '-1')
          m.focus()
        }}
        className="mono fixed left-3 top-3 z-[120] -translate-y-20 bg-ink px-3 py-2 text-paper focus:translate-y-0"
      >
        Skip to content
      </a>
      {!booted && <Loader onDone={onBooted} />}
      <Nav />
      <main id="main" key={key}>
        {route.name === 'project' ? (
          <Suspense fallback={<div className="dark h-screen" />}>
            <CaseStudy id={route.id} />
          </Suspense>
        ) : (
          <Home ready={booted} />
        )}
      </main>
      <Footer />
      <CommandPalette />
      <TransitionOverlay />
      <Cursor />
      <div className="grain" aria-hidden />
    </>
  )
}
