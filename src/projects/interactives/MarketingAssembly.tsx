import type { CSSProperties } from 'react'
import { projectById } from '../../data/projects'

const p = projectById['cropdesk-marketing']
export const MARKETING_STAGES = p.workflow // COMPLEX SYSTEM → PRODUCT STORY → VISUAL SYSTEM → CUSTOMER UNDERSTANDS

// Terms taken from the project documentation — the raw material the page had to explain.
const TERMS = ['NEST', 'SEED', 'CropDesk', '14 parameters', '4 physical domains', 'monitoring', 'analytics', 'alerts', 'decision support', 'checkpoints', 'targeted spray', 'crop rows']

type Box = Partial<Record<'left' | 'top' | 'width' | 'height' | 'opacity' | 'rotate', number>>
const place = (b: Box, extra: CSSProperties = {}): CSSProperties => ({
  left: `${b.left ?? 0}%`,
  top: `${b.top ?? 0}%`,
  width: b.width !== undefined ? `${b.width}%` : undefined,
  height: b.height !== undefined ? `${b.height}%` : undefined,
  opacity: b.opacity ?? 1,
  transform: `rotate(${b.rotate ?? 0}deg)`,
  transition: 'all .9s var(--ease-out)',
  ...extra,
})

/** An editorial page assembling itself: raw technical terms → story structure → visual system → the real page. */
export function MarketingAssembly({ stage }: { stage: number }) {
  const shot = p.assets.screenshots[0]
  const chaos = stage === 0

  return (
    <div className="relative aspect-[16/10] w-full overflow-hidden bg-paper-3" aria-label={`Marketing page assembly — ${MARKETING_STAGES[stage]}`} role="img">
      {/* visual system: sky / field backdrop */}
      <div className="absolute inset-0" style={{ background: 'linear-gradient(#6f93b5 0%, #b8cbd6 45%, #6f8f4e 62%, #3f6a2e 100%)', opacity: stage >= 2 ? 1 : 0, transition: 'opacity .9s' }} />

      {/* headline bars */}
      {[0, 1, 2].map((i) => (
        <span key={i} className="absolute block" style={place(
          chaos ? { left: 10 + i * 25, top: 80 - i * 8, width: 6, height: 2, opacity: 0 } : { left: 7, top: 22 + i * 8.5, width: [38, 44, 30][i], height: 6 },
          { background: stage >= 2 ? '#fff' : 'var(--ink)', transitionDelay: `${i * 60}ms` },
        )} />
      ))}
      {/* paragraph lines */}
      {[0, 1, 2, 3].map((i) => (
        <span key={i} className="absolute block h-[1.3%]" style={place(
          chaos ? { left: 50, top: 50, width: 0, opacity: 0 } : { left: 7, top: 52 + i * 3.6, width: [40, 42, 38, 26][i] },
          { background: stage >= 2 ? 'rgba(255,255,255,.8)' : 'var(--muted)', transitionDelay: `${150 + i * 50}ms` },
        )} />
      ))}
      {/* call to action */}
      <span className="absolute block rounded-full" style={place(chaos ? { left: 40, top: 90, width: 0, height: 7, opacity: 0 } : { left: 7, top: 72, width: 12, height: 7 }, { background: stage >= 2 ? '#2f8f46' : 'var(--ink)' })} />
      {/* product panel + floating cards */}
      <span className="absolute block" style={place(chaos ? { left: 60, top: 40, width: 0, height: 0, opacity: 0 } : { left: 55, top: 30, width: 34, height: 40 }, { background: stage >= 2 ? '#f3f3ef' : 'transparent', border: '1px solid var(--line)' })} />

      {TERMS.map((t, i) => {
        const card = i < 3
        const r = (i * 97) % 100
        const chaotic: Box = { left: 4 + ((i * 37) % 78), top: 6 + ((i * 53) % 82), rotate: (r - 50) / 5 }
        const ordered: Box = card
          ? { left: [52, 76, 62][i], top: [20, 20, 62][i] }
          : { left: 52 + ((i - 3) % 3) * 14, top: 79 + Math.floor((i - 3) / 3) * 5.5, opacity: stage === 1 ? 0.8 : 0 }
        return (
          <span key={t} className="absolute whitespace-nowrap font-mono text-[clamp(8px,1.1vw,12px)] uppercase tracking-wider"
            style={place(chaos ? chaotic : ordered, {
              padding: card && !chaos ? '0.5em 0.8em' : '0.2em 0.4em',
              background: card && stage >= 2 ? '#141412' : card && stage === 1 ? 'var(--paper)' : 'transparent',
              color: card && stage >= 2 ? '#79b065' : 'var(--ink)',
              border: card && !chaos ? '1px solid var(--line)' : 'none',
              transitionDelay: `${i * 35}ms`,
            })}>
            {t}
          </span>
        )
      })}

      {/* the real page */}
      <img src={shot.src} alt={shot.alt} loading="lazy" className="absolute inset-0 h-full w-full object-contain"
        style={{ opacity: stage === 3 ? 1 : 0, transform: stage === 3 ? 'scale(1)' : 'scale(1.04)', transition: 'opacity .9s, transform 1.2s var(--ease-out)' }} />

      <span className="mono absolute bottom-3 left-3 bg-ink px-2 py-1 text-paper">{String(stage + 1).padStart(2, '0')} · {MARKETING_STAGES[stage]}</span>
    </div>
  )
}
