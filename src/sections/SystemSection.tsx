import { lazy, useMemo, useState } from 'react'
import { MaskLines, Reveal } from '../components/Reveal'
import { SceneMount } from '../components/SceneMount'
import { edges, neighbours, nodes } from '../data/graph'
import { projectById, type ProjectId } from '../data/projects'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { openProject } from '../utils/router'
import { Skills } from './Skills'

const ConstellationScene = lazy(() => import('../scenes/ConstellationScene'))

export function SystemSection() {
  const [active, setActive] = useState<string | null>(null)
  const lit = useMemo(() => (active ? neighbours(active) : new Set<string>()), [active])
  const reduced = useReducedMotion()
  const open = (id: ProjectId, el: Element) => openProject(id, el)

  return (
    <section id="system" aria-labelledby="system-title" className="dark py-20 md:py-28">
      <div className="wrap">
        <Reveal className="flex items-center gap-4">
          <span className="mono">09 — The system</span>
          <span className="rule flex-1" />
        </Reveal>
        <div className="mt-10 grid gap-6 md:grid-cols-[1.4fr_1fr] md:items-end">
          <MaskLines as="h2" className="display text-[clamp(2.6rem,7vw,7.5rem)]" lines={[<span id="system-title">Different projects.</span>, <span className="text-green-lit">One builder.</span>]} />
          <Reveal delay={100}>
            <p className="max-w-md text-[17px] leading-relaxed text-on-dark-muted">
              Every project shares disciplines with others. Hover a system to see what it connects to; open it to go inside.
            </p>
          </Reveal>
        </div>
      </div>

      <SceneMount
        className="relative mt-8 h-[72svh] min-h-[460px] w-full"
        label="Constellation of projects connected through shared disciplines"
        fallback={<ConstellationFallback active={active} lit={lit} onHover={setActive} onOpen={open} />}
      >
        <ConstellationScene active={active} lit={lit} onHover={setActive} onOpen={open} reduced={reduced} />
      </SceneMount>

      <div className="wrap">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-line-dark pt-5">
          <span className="mono text-on-dark-muted">Connected to {active ? `${projectById[active as ProjectId]?.title ?? active}` : '—'}</span>
          <ul className="mono flex flex-wrap gap-x-4 gap-y-1 text-on-dark-muted" aria-live="polite">
            {[...lit].filter((id) => id !== active).map((id) => (
              <li key={id} className="text-green-lit">{nodes.find((n) => n.id === id)?.label}</li>
            ))}
          </ul>
        </div>
        <Skills />
      </div>
    </section>
  )
}

const flatY = (n: (typeof nodes)[number]) => n.pos[2] + n.pos[1] * 0.6
const B = {
  x0: Math.min(...nodes.map((n) => n.pos[0])),
  x1: Math.max(...nodes.map((n) => n.pos[0])),
  y0: Math.min(...nodes.map(flatY)),
  y1: Math.max(...nodes.map(flatY)),
}

/** Same graph, drawn flat in SVG, with the same buttons. */
function ConstellationFallback({ active, lit, onHover, onOpen }: {
  active: string | null
  lit: Set<string>
  onHover: (id: string | null) => void
  onOpen: (id: ProjectId, el: Element) => void
}) {
  const xy = (id: string) => {
    const n = nodes.find((k) => k.id === id)!
    return [8 + ((n.pos[0] - B.x0) / (B.x1 - B.x0)) * 84, 10 + ((flatY(n) - B.y0) / (B.y1 - B.y0)) * 80]
  }
  return (
    <div className="relative h-full w-full">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden>
        {edges.map(([a, b]) => {
          const [x1, y1] = xy(a)
          const [x2, y2] = xy(b)
          const hot = active && (a === active || b === active)
          return <line key={a + b} x1={x1} y1={y1} x2={x2} y2={y2} stroke={hot ? '#79b065' : 'rgba(236,233,225,.16)'} strokeWidth={hot ? 1.5 : 1} vectorEffect="non-scaling-stroke" />
        })}
      </svg>
      {nodes.map((n) => {
        const [x, y] = xy(n.id)
        const dim = active && !lit.has(n.id)
        return n.kind === 'project' ? (
          <button key={n.id} type="button" className="mono absolute min-h-8 -translate-x-1/2 -translate-y-1/2 bg-graphite px-2" style={{ left: `${x}%`, top: `${y}%`, opacity: dim ? 0.35 : 1 }}
            onMouseEnter={() => onHover(n.id)} onMouseLeave={() => onHover(null)} onFocus={() => onHover(n.id)} onBlur={() => onHover(null)}
            onClick={(e) => onOpen(n.project!, e.currentTarget)}>
            {n.label}
          </button>
        ) : (
          <span key={n.id} className="absolute -translate-x-1/2 -translate-y-1/2 font-mono text-[10px] text-on-dark-muted" style={{ left: `${x}%`, top: `${y}%`, opacity: dim ? 0.3 : 1, color: active && lit.has(n.id) ? '#79b065' : undefined }}>
            {n.label}
          </span>
        )
      })}
    </div>
  )
}
