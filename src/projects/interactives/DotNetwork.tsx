import { useState } from 'react'

type Role = 'Founder' | 'CEO' | 'Mentor' | 'Designer' | 'Learner'
interface Person {
  id: number
  role: Role
}

// Roles only — no real people are represented.
const PEOPLE: Person[] = [
  ...(['Founder', 'CEO', 'Mentor', 'Designer', 'Founder', 'Mentor', 'CEO', 'Designer'] as Role[]).map((role, id) => ({ id, role })),
  ...Array.from({ length: 7 }, (_, i) => ({ id: 8 + i, role: 'Learner' as Role })),
]
const EXPERIENCED = PEOPLE.filter((p) => p.role !== 'Learner')
const LEARNERS = PEOPLE.filter((p) => p.role === 'Learner')

// Each person with experience connects to three learners.
const LINKS: [number, number][] = EXPERIENCED.flatMap((e, i) => [0, 2, 5].map((k) => [e.id, LEARNERS[(i + k) % LEARNERS.length].id] as [number, number]))
const TOPICS = ['Design', 'Innovation', 'Practical knowledge']
const ACCENT = '#c8452c'

function networkPos(p: Person): [number, number] {
  if (p.role === 'Learner') {
    const i = p.id - 8
    const a = (i / LEARNERS.length) * Math.PI * 2 + 0.3
    return [300 + Math.cos(a) * 70, 190 + Math.sin(a) * 58]
  }
  const a = (p.id / EXPERIENCED.length) * Math.PI * 2 - Math.PI / 2
  return [300 + Math.cos(a) * 225, 190 + Math.sin(a) * 140]
}

function platformPos(p: Person): [number, number] {
  if (p.role === 'Learner') return [-40, -40]
  const col = p.id % 2
  const row = Math.floor(p.id / 2)
  return [70 + col * 280, 55 + row * 85]
}

/** Human nodes. Pick someone to see the learning relationship; switch to see the network become a platform. */
export function DotNetwork() {
  const [focus, setFocus] = useState<number | null>(0)
  const [platform, setPlatform] = useState(false)
  const person = focus === null ? null : PEOPLE[focus]
  const linked = new Set(
    focus === null ? [] : LINKS.filter(([a, b]) => a === focus || b === focus).flatMap(([a, b]) => [a, b]),
  )

  const pos = platform ? platformPos : networkPos

  return (
    <div className="flex h-full flex-col bg-paper-2">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-3">
        <span className="mono text-muted">{platform ? 'Learning platform · sessions' : 'Human network · connections'}</span>
        <div role="group" aria-label="View" className="flex">
          {['Network', 'Platform'].map((v, i) => (
            <button key={v} type="button" onClick={() => setPlatform(i === 1)} aria-pressed={platform === (i === 1)}
              className={`mono min-h-9 border border-line px-3 ${platform === (i === 1) ? 'bg-ink text-paper' : ''}`}>
              {v}
            </button>
          ))}
        </div>
      </div>

      <div className="relative my-auto aspect-[600/380] w-full">
        <svg viewBox="0 0 600 380" className="absolute inset-0 h-full w-full" aria-hidden>
          <g style={{ opacity: platform ? 0 : 1, transition: 'opacity .5s' }}>
            {LINKS.map(([a, b]) => {
              const on = linked.has(a) && linked.has(b) && (a === focus || b === focus)
              const [x1, y1] = networkPos(PEOPLE[a])
              const [x2, y2] = networkPos(PEOPLE[b])
              return <line key={`${a}-${b}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke={on ? ACCENT : 'rgba(20,20,18,.14)'} strokeWidth={on ? 1.5 : 1} style={{ transition: 'stroke .4s' }} />
            })}
          </g>
          {platform && EXPERIENCED.map((p) => {
            const [x, y] = platformPos(p)
            return (
              <g key={p.id} className="reveal is-in">
                <rect x={x - 30} y={y - 30} width="250" height="62" fill="none" stroke="rgba(20,20,18,.18)" />
                <text x={x + 32} y={y - 6} fontSize="10" fontFamily="IBM Plex Mono, monospace" letterSpacing="1" fill="#66635b">ONLINE SESSION</text>
                <text x={x + 32} y={y + 12} fontSize="12" fontFamily="IBM Plex Mono, monospace" fill="#141412">{p.role.toUpperCase()} → LEARNERS</text>
                {[0, 1, 2].map((k) => <circle key={k} cx={x + 186 + k * 12} cy={y} r="4" fill={ACCENT} opacity={0.4 + k * 0.2} />)}
              </g>
            )
          })}
        </svg>

        {PEOPLE.map((p) => {
          const [x, y] = pos(p)
          const learner = p.role === 'Learner'
          const active = focus === p.id
          const dim = focus !== null && !linked.has(p.id) && !platform
          const hidden = platform && learner
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => setFocus(p.id)}
              aria-pressed={active}
              onMouseEnter={() => setFocus(p.id)}
              onFocus={() => setFocus(p.id)}
              tabIndex={hidden ? -1 : 0}
              aria-hidden={hidden}
              aria-label={`${p.role}${learner ? '' : ' — show learning relationships'}`}
              className="absolute grid -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full font-mono text-[10px] transition-all duration-700"
              style={{
                left: `${(x / 600) * 100}%`,
                top: `${(y / 380) * 100}%`,
                width: learner ? 26 : 40,
                height: learner ? 26 : 40,
                opacity: hidden ? 0 : dim ? 0.35 : 1,
                background: active ? ACCENT : learner ? 'var(--paper)' : 'var(--ink)',
                color: active ? '#fff' : learner ? 'var(--ink)' : 'var(--paper)',
                border: `1px solid ${learner ? 'var(--ink)' : 'transparent'}`,
                transitionTimingFunction: 'var(--ease-out)',
              }}
            >
              {p.role === 'CEO' ? 'CEO' : p.role[0]}
            </button>
          )
        })}
      </div>

      <div className="grid gap-2 border-t border-line p-4 md:grid-cols-[1fr_auto] md:items-center" aria-live="polite">
        {person ? (
          <p className="text-[15px]">
            <span className="mono mr-2" style={{ color: ACCENT }}>{person.role}</span>
            {person.role === 'Learner'
              ? 'connected to people with experience through online sessions.'
              : 'shares experience with learners through online sessions.'}
          </p>
        ) : (
          <p className="text-[15px] text-muted">Select a person to see their learning relationships.</p>
        )}
        <ul className="flex flex-wrap gap-1.5">
          {TOPICS.map((t) => <li key={t} className="chip">{t}</li>)}
        </ul>
      </div>
    </div>
  )
}
