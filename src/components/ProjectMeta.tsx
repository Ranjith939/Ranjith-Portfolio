import { ArrowUpRight } from 'lucide-react'
import type { Project } from '../data/projects'
import { Placeholder } from './Placeholder'

/** TEAM PROJECT / BUILT AT CROPNOW / priority — always shown, so no project reads as a solo build. */
export function ProjectBadges({ p, className = '' }: { p: Project; className?: string }) {
  return (
    <div className={`flex flex-wrap gap-2 ${className}`}>
      <span className="chip">{p.type}</span>
      {p.builtAtCropNow && <span className="chip">Built at CropNow</span>}
      {p.company && !p.builtAtCropNow && <span className="chip">{p.company}</span>}
      <span className="chip opacity-60">{p.priority}</span>
    </div>
  )
}

export function Contribution({ p, compact = false }: { p: Project; compact?: boolean }) {
  return (
    <div>
      <p className="mono opacity-60">My contribution</p>
      <p className={compact ? 'mt-1 text-[15px] leading-snug' : 'mt-2 text-lg leading-snug'}>{p.contribution.role}</p>
      {!compact && p.contribution.areas.length > 1 && (
        <ul className="mt-3 flex flex-wrap gap-1.5">
          {p.contribution.areas.map((a) => (
            <li key={a} className="chip">
              {a}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export function TechList({ p, max }: { p: Project; max?: number }) {
  if (!p.technologies.length) return <Placeholder label="ADD TECHNOLOGY" />
  const list = max ? p.technologies.slice(0, max) : p.technologies
  return (
    <ul className="flex flex-wrap gap-x-3 gap-y-1" aria-label="Technologies">
      {list.map((t) => (
        <li key={t} className="mono opacity-70">
          {t}
        </li>
      ))}
      {max && p.technologies.length > max && <li className="mono opacity-40">+{p.technologies.length - max}</li>}
    </ul>
  )
}

const LINKS = [
  ['live', 'Live project'],
  ['github', 'GitHub'],
  ['demo', 'Demo'],
  ['caseStudy', 'Case study'],
] as const

/** Only links that exist render — a missing link renders nothing. */
export function ProjectLinks({ p }: { p: Project }) {
  const present = LINKS.filter(([key]) => p.links[key])
  if (!present.length) return null
  return (
    <div className="flex flex-wrap items-center gap-2">
      {present.map(([key, label]) => (
        <a key={key} className="btn" href={p.links[key]} target="_blank" rel="noreferrer">
          {label} <ArrowUpRight size={14} aria-hidden />
        </a>
      ))}
    </div>
  )
}
