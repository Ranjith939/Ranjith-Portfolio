import { lazy, useEffect, useState } from 'react'
import { FlowDiagram } from '../components/FlowDiagram'
import { SceneMount } from '../components/SceneMount'
import type { Project } from '../data/projects'
import { useAutoStages } from '../hooks/useAutoStages'
import { useInView } from '../hooks/useInView'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { FIELD_STAGES, POND_STAGES, ROOM_STAGES } from '../scenes/stages'
import { DotNetwork } from './interactives/DotNetwork'
import { MarketingAssembly, MARKETING_STAGES } from './interactives/MarketingAssembly'
import { SankethaNetwork } from './interactives/SankethaNetwork'
import { SeedInspection } from './interactives/SeedInspection'
import { VoteFlow } from './interactives/VoteFlow'

export const FieldScene = lazy(() => import('../scenes/FieldScene'))
export const PondScene = lazy(() => import('../scenes/PondScene'))
export const RoomScene = lazy(() => import('../scenes/RoomScene'))

export const SCENE_FOR = {
  nest: { Scene: FieldScene, stages: FIELD_STAGES, dark: true },
  'aqua-nest': { Scene: PondScene, stages: POND_STAGES, dark: true },
  housemax: { Scene: RoomScene, stages: ROOM_STAGES, dark: false },
} as const

const HOUSEMAX_PROMPT = 'I want a calm modern living room.'

/** Home-page chapter visual: each project's own interaction, in preview form. */
export function ProjectVisual({ p }: { p: Project }) {
  switch (p.id) {
    case 'nest':
    case 'aqua-nest':
    case 'housemax':
      return <AutoStageScene p={p} />
    case 'seed':
      return <SeedInspection />
    case 'sanketha':
      return <SankethaNetwork compact />
    case 'the-dot':
      return <DotNetwork />
    case 'cropdesk-marketing':
      return <AutoMarketing />
    case 'revavote':
      return <VoteFlow />
  }
}

function AutoStageScene({ p }: { p: Project }) {
  const cfg = SCENE_FOR[p.id as keyof typeof SCENE_FOR]
  const [ref, inView] = useInView<HTMLDivElement>({ threshold: 0.35 })
  const { stage, setStage, progress } = useAutoStages(cfg.stages.length, inView, p.id === 'aqua-nest' ? 2400 : 3000)
  const reduced = useReducedMotion()
  const { Scene } = cfg

  return (
    <div ref={ref} className={`relative ${cfg.dark ? 'bg-graphite' : 'bg-paper-2'}`}>
      <SceneMount
        className="relative h-[62svh] min-h-[420px] w-full md:h-[74svh]"
        label={`${p.title} — ${p.visualConcept}`}
        fallback={
          <div className="relative grid h-full place-items-center p-6">
            {p.assets.screenshots[0] && <img src={p.assets.screenshots[0].src} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-25" />}
            <FlowDiagram className="relative" steps={cfg.stages} active={stage} accent={p.accent} />
          </div>
        }
      >
        <Scene progress={progress} reduced={reduced} />
      </SceneMount>

      {p.id === 'housemax' && <PromptCard stage={stage} />}

      <div className={`flex items-center justify-between gap-4 border-t px-4 py-3 ${cfg.dark ? 'border-line-dark' : 'border-line'}`}>
        <ol className="no-scrollbar flex gap-1 overflow-x-auto" aria-label={`${p.title} stages`}>
          {cfg.stages.map((s, i) => (
            <li key={s}>
              <button
                type="button"
                onClick={() => setStage(i)}
                aria-pressed={i === stage}
                className="mono min-h-9 whitespace-nowrap border px-2.5 text-[10px] transition-colors duration-300"
                style={{
                  borderColor: i === stage ? p.accent : 'transparent',
                  color: i === stage ? p.accent : undefined,
                  opacity: i === stage ? 1 : 0.55,
                }}
              >
                {String(i + 1).padStart(2, '0')} {s}
              </button>
            </li>
          ))}
        </ol>
        <span className="mono hidden shrink-0 opacity-50 md:block">{p.id === 'housemax' ? 'Concept visualisation' : 'Illustrative system view'}</span>
      </div>
    </div>
  )
}

/** The Housemax preference, typed into the room. */
export function PromptCard({ stage, className = 'left-4 top-4 md:left-6 md:top-6' }: { stage: number; className?: string }) {
  const [typed, setTyped] = useState(stage >= 1 ? HOUSEMAX_PROMPT.length : 0)
  useEffect(() => {
    if (stage < 1) return setTyped(0)
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return setTyped(HOUSEMAX_PROMPT.length)
    let n = 0
    const t = setInterval(() => {
      n++
      setTyped(n)
      if (n >= HOUSEMAX_PROMPT.length) clearInterval(t)
    }, 32)
    return () => clearInterval(t)
    // retype only when entering the preference stage
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage >= 1])
  const tags = ['CALM', 'MODERN', 'LIVING ROOM']
  return (
    <div className={`pointer-events-none absolute w-[min(78vw,340px)] border border-line bg-paper/95 p-4 ${className}`} aria-live="polite">
      <p className="mono text-muted">{ROOM_STAGES[stage]}</p>
      <p className="mt-2 min-h-[3em] text-lg leading-snug">
        {stage === 0 ? <span className="text-muted">An empty room.</span> : <>“{HOUSEMAX_PROMPT.slice(0, typed)}<span className="blink">▍</span>”</>}
      </p>
      <ul className="mt-3 flex gap-1.5 transition-opacity duration-500" style={{ opacity: stage >= 2 ? 1 : 0 }}>
        {tags.map((t) => <li key={t} className="chip !border-green text-green">{t}</li>)}
      </ul>
    </div>
  )
}

function AutoMarketing() {
  const [ref, inView] = useInView<HTMLDivElement>({ threshold: 0.4 })
  const { stage, setStage } = useAutoStages(MARKETING_STAGES.length, inView, 2600)
  return (
    <div ref={ref}>
      <MarketingAssembly stage={stage} />
      <ol className="flex flex-wrap gap-1 border-t border-line p-3">
        {MARKETING_STAGES.map((s, i) => (
          <li key={s}>
            <button type="button" onClick={() => setStage(i)} aria-pressed={i === stage}
              className={`mono min-h-9 border px-2.5 text-[10px] ${i === stage ? 'border-ink bg-ink text-paper' : 'border-transparent opacity-60'}`}>
              {s}
            </button>
          </li>
        ))}
      </ol>
    </div>
  )
}

export const hasScene = (id: string): id is keyof typeof SCENE_FOR => id in SCENE_FOR
