import { ArrowLeft, ArrowRight } from 'lucide-react'
import { useRef, useState, type ReactNode } from 'react'
import { FlowDiagram } from '../components/FlowDiagram'
import { Shot, Video } from '../components/Media'
import { Placeholder } from '../components/Placeholder'
import { ProjectBadges, ProjectLinks } from '../components/ProjectMeta'
import { MaskLines, Reveal } from '../components/Reveal'
import { SceneMount } from '../components/SceneMount'
import { nextProject, projectById, type Project, type ProjectId } from '../data/projects'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { useScrollProgress } from '../hooks/useScrollProgress'
import { goToSection, openProject } from '../utils/router'
import { DotNetwork } from './interactives/DotNetwork'
import { MarketingAssembly, MARKETING_STAGES } from './interactives/MarketingAssembly'
import { SankethaNetwork } from './interactives/SankethaNetwork'
import { SeedInspection } from './interactives/SeedInspection'
import { VoteFlow } from './interactives/VoteFlow'
import { hasScene, PromptCard, SCENE_FOR } from './ProjectVisual'

const DEV = import.meta.env.DEV

/** A project's dedicated scene: signature experience, then 01–09. */
export default function CaseStudy({ id }: { id: ProjectId }) {
  const p = projectById[id]
  const dark = p.priority === 'FLAGSHIP'
  const next = nextProject(id)

  return (
    <article aria-labelledby="case-title">
      <header className={`${dark ? 'dark' : ''} pb-14 pt-28 md:pb-20 md:pt-36`}>
        <div className="wrap">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <button type="button" onClick={() => goToSection('work')} className="mono inline-flex min-h-11 items-center gap-2 hover:opacity-60">
              <ArrowLeft size={14} aria-hidden /> All work
            </button>
            <span className="mono text-muted">{p.chapter.number} — {p.chapter.name}</span>
          </div>
          <MaskLines as="h1" className="display mt-10 text-[clamp(3.2rem,11vw,12.5rem)] md:mt-16" lines={[<span id="case-title">{p.title}</span>]} />
          <div className="mt-8 grid gap-8 md:mt-12 md:grid-cols-[1.2fr_1fr] md:items-end">
            <Reveal>
              <p className="max-w-2xl text-[clamp(1.35rem,2.4vw,2.2rem)] leading-tight tracking-tight">{p.tagline}</p>
            </Reveal>
            <Reveal delay={100} className="grid gap-4 md:justify-items-end">
              <ProjectBadges p={p} className="md:justify-end" />
              <dl className="mono grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 md:text-right">
                <dt className="text-muted">Category</dt>
                <dd>{p.category}</dd>
                <dt className="text-muted">My contribution</dt>
                <dd>{p.contribution.role}</dd>
              </dl>
              <ProjectLinks p={p} />
            </Reveal>
          </div>
        </div>
      </header>

      <Signature p={p} />

      <div className={dark ? '' : 'border-t border-line'}>
        <Section n="01" title="Overview">
          <p className="text-[clamp(1.5rem,3vw,2.8rem)] leading-[1.15] tracking-tight">{p.description}</p>
        </Section>

        <Section n="02" title="The problem">
          <p className="max-w-3xl text-[clamp(1.25rem,2vw,1.8rem)] leading-snug tracking-tight">{p.problem}</p>
        </Section>

        <Section n="03" title="The approach">
          <p className="max-w-3xl text-[clamp(1.25rem,2vw,1.8rem)] leading-snug tracking-tight">{p.approach}</p>
        </Section>

        <Section n="04" title="My contribution">
          <p className="mono text-muted">{p.type} · this is my part of it</p>
          <p className="mt-3 text-[clamp(1.6rem,3vw,2.6rem)] font-medium tracking-tight">{p.contribution.role}</p>
          {p.contribution.summary && <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">{p.contribution.summary}</p>}
          {p.contribution.areas.length > 0 && (
            <ul className="mt-6 flex flex-wrap gap-2">
              {p.contribution.areas.map((a) => <li key={a} className="chip !py-2 !text-[12px]">{a}</li>)}
            </ul>
          )}
          {p.builtAtCropNow && <p className="mono mt-6 text-muted">Built at CropNow</p>}
        </Section>

        <Section n="05" title="The system">
          <DualView p={p} />
        </Section>

        <Section n="06" title="Technology">
          {p.technologies.length ? (
            <ul className="grid grid-cols-2 border-l border-t border-line sm:grid-cols-3 lg:grid-cols-4">
              {p.technologies.map((t, i) => (
                <Reveal as="li" key={t} delay={i * 40} className="border-b border-r border-line p-4 md:p-5">
                  <span className="mono text-muted">{String(i + 1).padStart(2, '0')}</span>
                  <span className="mt-6 block text-lg tracking-tight md:text-xl">{t}</span>
                </Reveal>
              ))}
            </ul>
          ) : (
            <Placeholder label="ADD TECHNOLOGY" />
          )}
        </Section>

        <Section n="07" title={p.id === 'aqua-nest' ? 'Intelligence roadmap' : 'Interaction / workflow'}>
          <Workflow p={p} />
        </Section>

        {(p.metrics.length > 0 || p.outcome || DEV) && (
          <Section n="08" title="Outcome">
            {p.metrics.length > 0 && (
              <dl className="grid grid-cols-1 gap-8 min-[400px]:grid-cols-2 md:grid-cols-4">
                {p.metrics.map((m) => (
                  <Reveal key={m.label} className="flex flex-col-reverse border-t border-ink pt-4">
                    <dt className="mono mt-2 text-muted">{m.label}</dt>
                    <dd className="text-[clamp(2.2rem,4.5vw,4rem)] font-medium leading-none tracking-tight">{m.value}</dd>
                  </Reveal>
                ))}
              </dl>
            )}
            {p.metrics.length > 0 && <p className="mono mt-4 text-muted">Documented project facts</p>}
            {p.outcome ? <p className="mt-8 max-w-3xl text-xl leading-snug">{p.outcome}</p> : <Placeholder label="ADD OUTCOME" className="mt-6" />}
          </Section>
        )}

        {(p.lessons || DEV) && (
          <Section n="09" title="Lessons">
            {p.lessons ? <p className="max-w-3xl text-xl leading-snug">{p.lessons}</p> : <Placeholder label="ADD LESSONS" />}
          </Section>
        )}

        {(p.assets.screenshots.length > 0 || p.assets.videos.length > 0) && (
          <Section n="—" title="Assets">
            <div className="grid gap-8">
              {p.assets.videos.map((v) => <Video key={v.src} asset={v} />)}
              {p.assets.screenshots.map((s) => (
                <Reveal key={s.src}>
                  <Shot asset={s} />
                </Reveal>
              ))}
            </div>
          </Section>
        )}
      </div>

      <NextProject p={next} />
    </article>
  )
}

function Section({ n, title, children }: { n: string; title: string; children: ReactNode }) {
  return (
    <section className="wrap grid gap-6 border-b border-line py-14 md:grid-cols-[minmax(10rem,16rem)_1fr] md:gap-12 md:py-24" aria-label={title}>
      <Reveal className="md:sticky md:top-24 md:self-start">
        <p className="mono text-muted">{n}</p>
        <h2 className="mono mt-1">{title}</h2>
      </Reveal>
      <Reveal delay={80}>{children}</Reveal>
    </section>
  )
}

/** PRODUCT VIEW / ENGINEERING VIEW */
function DualView({ p }: { p: Project }) {
  const [eng, setEng] = useState(false)
  const shot = p.assets.screenshots[0]
  return (
    <div>
      <div role="group" aria-label="View" className="inline-flex border border-line p-1">
        {['Product view', 'Engineering view'].map((label, i) => {
          const on = eng === (i === 1)
          return (
            <button key={label} type="button" aria-pressed={on} onClick={() => setEng(i === 1)}
              className={`mono min-h-10 px-4 transition-colors duration-300 ${on ? 'bg-ink text-paper' : 'text-muted hover:text-ink'}`}>
              {label}
            </button>
          )
        })}
      </div>

      <div className="mt-10" aria-live="polite">
        {!eng ? (
          <div key="product" className="reveal is-in grid gap-8 lg:grid-cols-[1fr_1.1fr] lg:items-center">
            <p className="text-[clamp(1.5rem,2.8vw,2.5rem)] leading-[1.15] tracking-tight">{p.productView}</p>
            {shot ? <Shot asset={shot} /> : p.assets.videos[0]?.poster && <img src={p.assets.videos[0].poster} alt="" loading="lazy" className="w-full" />}
          </div>
        ) : (
          <div key="eng" className="reveal is-in">
            <FlowDiagram steps={p.architecture} active={p.architecture.length - 1} accent={p.accent} label={`${p.title} architecture`} />
            <p className="mono mt-8 text-muted">Stack</p>
            <p className="mt-2 font-mono text-[13px]">{p.technologies.length ? p.technologies.join('  ·  ') : '—'}</p>
          </div>
        )}
      </div>
    </div>
  )
}

function Workflow({ p }: { p: Project }) {
  const [step, setStep] = useState(0)
  return (
    <div>
      <FlowDiagram steps={p.workflow} active={step} onSelect={setStep} accent={p.accent} label={`${p.title} workflow`} />
      <p className="mono mt-6 text-muted">Step {step + 1} of {p.workflow.length} — select a step</p>
      <p key={step} className="reveal is-in display mt-3 text-[clamp(2rem,5vw,4rem)]" style={{ color: p.accent }} aria-live="polite">{p.workflow[step]}</p>
      <p className="mt-6 max-w-2xl text-xl leading-snug tracking-tight">{p.interaction}</p>
      {p.id === 'aqua-nest' && (
        <p className="mt-4 max-w-2xl text-muted">
          Rules come first; machine learning is layered on as data accumulates. This is the direction of the intelligence layer — no validated accuracy figures are claimed.
        </p>
      )}
      {p.extra && (
        <div className="mt-10 grid gap-8 sm:grid-cols-2">
          {p.extra.map((g) => (
            <div key={g.label}>
              <p className="mono text-muted">{g.label}</p>
              <ul className="mt-3 divide-y divide-line border-y border-line">
                {g.items.map((it) => <li key={it} className="py-2.5 text-[17px]">{it}</li>)}
              </ul>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

/** The project's signature experience. Scene projects become scroll-driven camera journeys. */
function Signature({ p }: { p: Project }) {
  if (hasScene(p.id)) return <ScrollStory p={p} />
  if (p.id === 'cropdesk-marketing') return <MarketingStory />
  const inner = {
    seed: <SeedInspection tall />,
    sanketha: <SankethaNetwork />,
    'the-dot': <DotNetwork />,
    revavote: <VoteFlow />,
  }[p.id as 'seed' | 'sanketha' | 'the-dot' | 'revavote']
  return (
    <section aria-label={`${p.title} interactive`} className="wrap pb-16 md:pb-24">
      <Reveal className="border border-line">{inner}</Reveal>
      <p className="mono mt-3 text-muted">{p.visualConcept}</p>
    </section>
  )
}

function ScrollStory({ p }: { p: Project }) {
  const cfg = SCENE_FOR[p.id as keyof typeof SCENE_FOR]
  const ref = useRef<HTMLElement>(null)
  const { progress, stage } = useScrollProgress(ref, cfg.stages.length)
  const reduced = useReducedMotion()
  const { Scene } = cfg
  const last = stage === cfg.stages.length - 1

  return (
    <section ref={ref} className={`story ${cfg.dark ? 'dark' : 'bg-paper-2'}`} style={{ height: `${cfg.stages.length * 65 + 60}vh` }} aria-label={`${p.title} system journey`}>
      <div className="story-stage">
        <SceneMount className="absolute inset-0" label={`${p.title}: ${cfg.stages.join(', ')}`}
          fallback={<div className="grid h-full place-items-center p-8"><FlowDiagram steps={cfg.stages} active={stage} accent={p.accent} vertical /></div>}>
          <Scene progress={progress} reduced={reduced} />
        </SceneMount>

        {p.id === 'housemax' && <PromptCard stage={stage} className="left-[var(--gutter)] top-36" />}

        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-6 p-[var(--gutter)] pb-8">
          <div aria-live="polite">
            <p className="mono opacity-60">{String(stage + 1).padStart(2, '0')} / {String(cfg.stages.length).padStart(2, '0')}</p>
            <p className="display mt-2 text-[clamp(2rem,5.5vw,5rem)]" style={{ color: p.accent }}>{cfg.stages[stage]}</p>
          </div>
          <ol className="hidden gap-1 md:flex" aria-hidden>
            {cfg.stages.map((s, i) => (
              <li key={s} className="h-8 w-px transition-colors duration-300" style={{ background: i <= stage ? p.accent : 'var(--line)' }} />
            ))}
          </ol>
        </div>

        {p.id === 'nest' && (
          <aside className="absolute right-[var(--gutter)] top-24 w-[min(80vw,300px)] border border-line-dark bg-graphite/90 p-4 transition-all duration-500"
            style={{ opacity: last ? 1 : 0, transform: last ? 'none' : 'translateY(10px)' }} aria-hidden={!last}>
            <p className="mono text-green-lit">Decision support</p>
            <p className="mt-2 leading-snug">Field signals become monitoring, analytics and alerts people can act on.</p>
            <p className="mono mt-3 text-[10px] text-on-dark-muted">Dashboard values are interface data</p>
          </aside>
        )}
        {p.id === 'aqua-nest' && (
          <aside className="absolute right-[var(--gutter)] top-24 w-[min(80vw,300px)] border border-line-dark bg-graphite/90 p-4 transition-all duration-500"
            style={{ opacity: last ? 1 : 0 }} aria-hidden={!last}>
            <p className="mono text-[#9fe3ee]">Sensing → cloud → intelligence</p>
            <p className="mt-2 leading-snug">Six parameters, an ESP32 at the edge, AWS in the middle, Django and Aqua Nest OS on top.</p>
          </aside>
        )}

        <p className="mono pointer-events-none absolute left-[var(--gutter)] top-24 transition-opacity duration-500" style={{ opacity: stage === 0 ? 0.6 : 0 }}>Scroll to travel through the system</p>
      </div>
    </section>
  )
}

function MarketingStory() {
  const ref = useRef<HTMLElement>(null)
  const { stage } = useScrollProgress(ref, MARKETING_STAGES.length)
  return (
    <section ref={ref} className="story bg-paper-2" style={{ height: '320vh' }} aria-label="CropDesk marketing page assembly">
      <div className="story-stage grid place-items-center p-[var(--gutter)]">
        <div className="w-full max-w-5xl">
          <div className="mb-4 flex items-end justify-between gap-4">
            <p className="display text-[clamp(1.8rem,4.5vw,4rem)]" aria-live="polite">{MARKETING_STAGES[stage]}</p>
            <p className="mono text-muted">Scroll to assemble</p>
          </div>
          <div className="border border-line">
            <MarketingAssembly stage={stage} />
          </div>
        </div>
      </div>
    </section>
  )
}

function NextProject({ p }: { p: Project }) {
  return (
    <section className="dark" aria-label="Next project">
      <button type="button" data-cursor="explore" onClick={(e) => openProject(p.id, e.currentTarget)}
        className="wrap group flex w-full flex-col gap-6 py-20 text-left md:flex-row md:items-end md:justify-between md:py-28">
        <span>
          <span className="mono block text-on-dark-muted">Next — {p.chapter.number} {p.chapter.name}</span>
          <span className="display mt-4 block text-[clamp(3rem,9vw,9rem)] transition-colors group-hover:text-green-lit">{p.title}</span>
        </span>
        <ArrowRight size={48} strokeWidth={1} className="transition-transform duration-500 group-hover:translate-x-3" aria-hidden />
      </button>
    </section>
  )
}
