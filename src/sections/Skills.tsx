import { useState } from 'react'
import { Reveal } from '../components/Reveal'
import { projects } from '../data/projects'
import { skillAliases, skillGroups } from '../data/site'
import { openProject } from '../utils/router'

/** Projects where a skill appears, from each project's documented technologies/architecture. */
const projectsFor = (skill: string) => {
  const terms = (skillAliases[skill] ?? [skill]).map((t) => t.toLowerCase())
  return projects.filter((p) =>
    [...p.technologies, ...p.architecture].some((t) => {
      const tech = t.toLowerCase()
      return terms.some((term) => tech === term || tech.startsWith(term + ' '))
    }),
  )
}

/** Skills as a system: RANJITH at the centre, disciplines around it. Selecting one reveals where it is used. */
export function Skills() {
  const [sel, setSel] = useState(skillGroups[0].id)
  const group = skillGroups.find((g) => g.id === sel)!
  const n = skillGroups.length

  return (
    <div className="mt-24 md:mt-32" aria-labelledby="skills-title">
      <Reveal className="flex items-center gap-4">
        <h3 id="skills-title" className="mono">Toolkit — the parts of the system</h3>
        <span className="rule flex-1" />
      </Reveal>

      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_1fr] lg:items-center">
        {/* radial system */}
        <div className="relative mx-auto hidden aspect-square w-full max-w-[540px] sm:block">
          <svg viewBox="-100 -100 200 200" className="absolute inset-0 h-full w-full" aria-hidden>
            <circle r="70" fill="none" stroke="rgba(236,233,225,.12)" strokeDasharray="1 2" />
            <circle r="92" fill="none" stroke="rgba(236,233,225,.06)" />
            {skillGroups.map((g, i) => {
              const a = (i / n) * Math.PI * 2 - Math.PI / 2
              const on = g.id === sel
              return (
                <g key={g.id}>
                  <line x1={Math.cos(a) * 16} y1={Math.sin(a) * 16} x2={Math.cos(a) * 70} y2={Math.sin(a) * 70} stroke={on ? '#79b065' : 'rgba(236,233,225,.15)'} strokeWidth={on ? 0.6 : 0.3} style={{ transition: 'stroke .4s' }} />
                  {g.skills.map((_, k) => {
                    const b = a + (k - (g.skills.length - 1) / 2) * 0.1
                    return <circle key={k} cx={Math.cos(b) * 88} cy={Math.sin(b) * 88} r={on ? 1.6 : 0.9} fill={on ? '#79b065' : 'rgba(236,233,225,.35)'} style={{ transition: 'all .4s' }} />
                  })}
                </g>
              )
            })}
            <circle r="15" fill="#111211" stroke="rgba(236,233,225,.4)" strokeWidth=".4" />
          </svg>
          <span className="mono absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-[10px]">RANJITH</span>
          {skillGroups.map((g, i) => {
            const a = (i / n) * Math.PI * 2 - Math.PI / 2
            return (
              <button key={g.id} type="button" onClick={() => setSel(g.id)} aria-pressed={g.id === sel}
                className="mono absolute min-h-9 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap bg-graphite px-2 text-[10px] transition-colors"
                style={{ left: `${50 + Math.cos(a) * 35}%`, top: `${50 + Math.sin(a) * 35}%`, color: g.id === sel ? '#79b065' : undefined, border: `1px solid ${g.id === sel ? '#79b065' : 'rgba(236,233,225,.2)'}` }}>
                {g.label}
              </button>
            )
          })}
        </div>

        {/* touch: chips */}
        <div className="no-scrollbar -mx-[var(--gutter)] flex gap-2 overflow-x-auto px-[var(--gutter)] sm:hidden" role="group" aria-label="Skill categories">
          {skillGroups.map((g) => (
            <button key={g.id} type="button" onClick={() => setSel(g.id)} aria-pressed={g.id === sel}
              className={`mono min-h-11 shrink-0 border px-3 ${g.id === sel ? 'border-green-lit text-green-lit' : 'border-line-dark'}`}>
              {g.label}
            </button>
          ))}
        </div>

        <div aria-live="polite">
          <p className="mono text-green-lit">{group.label}</p>
          <ul className="mt-6 divide-y divide-line-dark border-y border-line-dark">
            {group.skills.map((s) => {
              const used = projectsFor(s)
              return (
                <li key={s} className="grid grid-cols-[minmax(7rem,1fr)_2fr] items-baseline gap-4 py-3.5">
                  <span className="text-xl tracking-tight">{s}</span>
                  <span className="flex flex-wrap gap-1.5">
                    {used.length ? (
                      used.map((p) => (
                        <button key={p.id} type="button" className="chip hover:border-green-lit hover:text-green-lit" onClick={(e) => openProject(p.id, e.currentTarget)}>
                          {p.shortTitle}
                        </button>
                      ))
                    ) : (
                      <span className="mono text-on-dark-muted/60">Not listed in a project here</span>
                    )}
                  </span>
                </li>
              )
            })}
          </ul>
        </div>
      </div>
    </div>
  )
}
