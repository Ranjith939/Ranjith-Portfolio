import { useEffect, useRef } from 'react'
import { projectById, type Project } from '../data/projects'
import { commitProjectRoute, endTransition, useTransition } from '../utils/router'
import { prefersReducedMotion } from '../hooks/useReducedMotion'

/**
 * Cinematic entry into a case study: the clicked element opens into a graphite field carrying the project's
 * own motif (signal rings, crop rows, a dive, a room, a packet...), the route swaps underneath, then the
 * field clears to reveal the case study.
 */
export function TransitionOverlay() {
  const t = useTransition()
  const el = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const node = el.current
    if (!t || !node) return
    const reduced = prefersReducedMotion()
    const r = Math.hypot(Math.max(t.x, innerWidth - t.x), Math.max(t.y, innerHeight - t.y))
    const from = `circle(0px at ${t.x}px ${t.y}px)`
    const full = `circle(${r}px at ${t.x}px ${t.y}px)`
    let cancelled = false

    const run = async () => {
      if (reduced) {
        await node.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 180, fill: 'forwards' }).finished
        commitProjectRoute(t.id)
        await node.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, delay: 80, fill: 'forwards' }).finished
      } else {
        await node.animate([{ clipPath: from }, { clipPath: full }], { duration: 760, easing: 'cubic-bezier(.65,0,.35,1)', fill: 'forwards' }).finished
        await new Promise((res) => setTimeout(res, 380))
        if (cancelled) return
        commitProjectRoute(t.id)
        await node.animate(
          [{ clipPath: 'inset(0 0 0 0)' }, { clipPath: 'inset(0 0 100% 0)' }],
          { duration: 720, delay: 120, easing: 'cubic-bezier(.65,0,.35,1)', fill: 'forwards' },
        ).finished
      }
      if (!cancelled) endTransition()
    }
    run()
    return () => {
      cancelled = true
    }
  }, [t])

  if (!t) return null
  const p = projectById[t.id]
  return (
    <div ref={el} className="dark fixed inset-0 z-[70] grid place-items-center" style={{ clipPath: 'circle(0px at 50% 50%)' }} aria-live="assertive">
      <Motif p={p} />
      <div className="relative text-center">
        <p className="mono text-on-dark-muted">Entering · {p.chapter.number} — {p.chapter.name}</p>
        <p className="display mt-3 text-[clamp(2.5rem,8vw,7rem)]">{p.title}</p>
      </div>
    </div>
  )
}

function Motif({ p }: { p: Project }) {
  const c = p.accent
  const common = 'pointer-events-none absolute inset-0 h-full w-full'
  switch (p.transition) {
    case 'rings':
    case 'people':
      return (
        <svg className={common} viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" aria-hidden>
          {[0, 1, 2, 3].map((i) => (
            <circle key={i} cx="50" cy="50" r="6" fill="none" stroke={c} strokeWidth=".15"
              style={{ transformOrigin: '50px 50px', animation: `pulse-ring 1.2s ${i * 0.25}s var(--ease-out) infinite` }} />
          ))}
          {p.transition === 'people' &&
            Array.from({ length: 10 }, (_, i) => {
              const a = (i / 10) * Math.PI * 2
              return <circle key={i} cx={50 + Math.cos(a) * 30} cy={50 + Math.sin(a) * 22} r=".8" fill={c} />
            })}
        </svg>
      )
    case 'rows':
      return (
        <svg className={common} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
          {Array.from({ length: 12 }, (_, i) => (
            <line key={i} x1={50 + (i - 5.5) * 1.2} y1="45" x2={50 + (i - 5.5) * 14} y2="100" stroke={c} strokeWidth=".12" opacity=".6" />
          ))}
        </svg>
      )
    case 'dive':
      return (
        <div className={common} style={{ background: `linear-gradient(to bottom, #0f1b1d, ${c}33)` }} aria-hidden>
          {Array.from({ length: 14 }, (_, i) => (
            <span key={i} className="absolute h-1.5 w-1.5 rounded-full border"
              style={{ borderColor: c, left: `${(i * 37) % 100}%`, bottom: `${(i * 13) % 30}%`, animation: `rise 1.6s ${i * 0.09}s linear infinite` }} />
          ))}
        </div>
      )
    case 'room':
      return (
        <svg className={common} viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" aria-hidden fill="none" stroke={c} strokeWidth=".15">
          <rect x="30" y="30" width="40" height="40" />
          <path d="M0 0L30 30M100 0L70 30M0 100L30 70M100 100L70 70" />
        </svg>
      )
    case 'packet':
      return (
        <svg className={common} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
          <path d="M-5 60 L30 40 L60 62 L105 38" fill="none" stroke={c} strokeWidth=".2" strokeDasharray="1.5 1.5" style={{ animation: 'dash .6s linear infinite' }} />
        </svg>
      )
    case 'editorial':
      return (
        <div className={`${common} flex flex-col justify-center gap-3 px-[12vw] opacity-25`} aria-hidden>
          {[80, 55, 70, 30].map((w, i) => (
            <span key={i} className="block h-3" style={{ width: `${w}%`, background: c }} />
          ))}
        </div>
      )
    case 'ballot':
      return (
        <svg className={common} viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet" aria-hidden fill="none" stroke={c} strokeWidth=".3">
          <rect x="40" y="36" width="20" height="26" opacity=".5" />
          <path d="M45 50l4 4 7-9" />
        </svg>
      )
  }
}
