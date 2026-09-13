import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { useRef, useState } from 'react'
import { MaskLines, Reveal } from '../components/Reveal'
import { Contribution, ProjectBadges, ProjectLinks, TechList } from '../components/ProjectMeta'
import { projects, type Project } from '../data/projects'
import { ProjectVisual } from '../projects/ProjectVisual'
import { isCoarse } from '../utils/env'
import { openProject } from '../utils/router'

const cover = (p: Project) => p.assets.screenshots[0]?.src ?? p.assets.videos[0]?.poster

export function Work() {
  return (
    <>
      <section id="work" aria-labelledby="work-title" className="wrap pb-16 pt-28 md:pb-24 md:pt-40">
        <div className="grid gap-10 md:grid-cols-[1fr_1.4fr]">
          <Reveal>
            <p className="mono text-muted">Index — {String(projects.length).padStart(2, '0')} systems</p>
            <p className="mono mt-2 text-muted">Every project is a team build</p>
          </Reveal>
          <MaskLines
            as="h2"
            className="display text-[clamp(2.4rem,5.6vw,6rem)]"
            lines={[<span id="work-title">Different worlds.</span>, <span className="text-muted">The same way</span>, <span className="text-muted">of building.</span>]}
          />
        </div>
        <WorkIndex />
      </section>

      {projects.map((p) => (
        <Chapter key={p.id} p={p} />
      ))}
    </>
  )
}

/** Desktop: rows with a cursor-following preview. Touch: a swipeable rail. */
function WorkIndex() {
  const [hover, setHover] = useState<Project | null>(null)
  const preview = useRef<HTMLDivElement>(null)

  const move = (e: React.PointerEvent) => {
    const el = preview.current
    if (el) el.style.transform = `translate3d(${e.clientX + 28}px, ${e.clientY - 120}px, 0)`
  }

  return (
    <>
      <ul className="mt-16 hidden border-t border-line md:block" onPointerMove={move} onPointerLeave={() => setHover(null)}>
        {projects.map((p, i) => (
          <Reveal as="li" key={p.id} delay={i * 40} className="border-b border-line">
            <button
              type="button"
              data-cursor="explore"
              onPointerEnter={() => setHover(p)}
              onClick={(e) => openProject(p.id, e.currentTarget)}
              className="group grid w-full grid-cols-[3rem_1.4fr_1fr_2rem] items-center gap-6 py-5 text-left transition-colors hover:bg-paper-2 lg:grid-cols-[4rem_1.3fr_1fr_1fr_2rem]"
            >
              <span className="mono pl-2 text-muted">{p.chapter.number}</span>
              <span className="text-[clamp(1.5rem,2.6vw,2.6rem)] font-medium leading-none tracking-[-0.035em] transition-transform duration-500 group-hover:translate-x-2">
                {p.title}
              </span>
              <span className="mono text-muted">{p.category}</span>
              <span className="mono hidden lg:block">
                {p.priority === 'FLAGSHIP' && <span className="mr-2 text-green">●</span>}
                {p.contribution.role}
              </span>
              <ArrowUpRight size={18} className="opacity-30 transition-opacity group-hover:opacity-100" aria-hidden />
            </button>
          </Reveal>
        ))}
      </ul>

      {!isCoarse && (
        <div ref={preview} aria-hidden className="pointer-events-none fixed left-0 top-0 z-40 hidden w-[340px] md:block"
          style={{ opacity: hover ? 1 : 0, transition: 'opacity .3s' }}>
          {projects.map((p) => (
            <div key={p.id} className="absolute inset-x-0 top-0 overflow-hidden bg-graphite shadow-2xl transition-[clip-path,opacity] duration-500"
              style={{ clipPath: hover?.id === p.id ? 'inset(0 0 0 0)' : 'inset(0 0 100% 0)', opacity: hover?.id === p.id ? 1 : 0 }}>
              {cover(p) && <img src={cover(p)} alt="" loading="lazy" className="aspect-[16/10] w-full object-cover object-left-top" />}
              <p className="mono px-3 py-2 text-on-dark">{p.chapter.number} — {p.chapter.name}</p>
            </div>
          ))}
        </div>
      )}

      <ul className="no-scrollbar -mx-[var(--gutter)] mt-12 flex snap-x snap-mandatory gap-3 overflow-x-auto px-[var(--gutter)] pb-2 md:hidden" aria-label="Projects">
        {projects.map((p) => (
          <li key={p.id} className="w-[78vw] shrink-0 snap-start">
            <button type="button" onClick={(e) => openProject(p.id, e.currentTarget)} className="block w-full text-left">
              <div className="aspect-[4/3] overflow-hidden bg-graphite">
                {cover(p) && <img src={cover(p)} alt="" loading="lazy" className="h-full w-full object-cover object-left-top" />}
              </div>
              <p className="mono mt-3 text-muted">{p.chapter.number} · {p.category}</p>
              <p className="mt-1 text-2xl font-medium tracking-tight">{p.title}</p>
              <p className="mono mt-1">{p.contribution.role}</p>
            </button>
          </li>
        ))}
      </ul>
    </>
  )
}

/** One chapter of the story. Visual weight follows priority. */
function Chapter({ p }: { p: Project }) {
  const flagship = p.priority === 'FLAGSHIP'
  const major = p.priority === 'MAJOR'
  const dark = flagship

  const header = (
    <Reveal className="flex items-center gap-4">
      <span className="mono">{p.chapter.number} — {p.chapter.name}</span>
      <span className="rule flex-1" />
      <span className="mono text-muted">{p.priority}</span>
    </Reveal>
  )

  const explore = (
    <div className="flex flex-wrap items-center gap-2">
      <button type="button" data-cursor="explore" className="btn group" onClick={(e) => openProject(p.id, e.currentTarget)}>
        Explore {p.title.includes('×') ? p.shortTitle : p.title}
        <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" aria-hidden />
      </button>
      <ProjectLinks p={p} />
    </div>
  )

  if (flagship || major) {
    return (
      <section id={`chapter-${p.id}`} aria-labelledby={`t-${p.id}`} className={`${dark ? 'dark' : ''} py-20 md:py-28`}>
        <div className="wrap">
          {header}
          <div className="mt-10 grid gap-8 md:mt-14 md:grid-cols-[1.3fr_1fr] md:items-end">
            <MaskLines as="h3" className={`display ${flagship ? 'text-[clamp(3rem,9vw,10rem)]' : 'text-[clamp(2.6rem,6.5vw,7rem)]'}`} lines={[<span id={`t-${p.id}`}>{p.title}</span>]} />
            <Reveal delay={120}>
              <p className="text-[clamp(1.2rem,1.8vw,1.7rem)] leading-snug tracking-tight">{p.tagline}</p>
              <ProjectBadges p={p} className="mt-5" />
            </Reveal>
          </div>
        </div>

        <Reveal className={`mt-10 md:mt-14 ${flagship ? '' : 'wrap'}`}>
          <div className={flagship ? '' : 'border border-line'}>
            <ProjectVisual p={p} />
          </div>
        </Reveal>

        <div className="wrap mt-10 grid gap-8 md:mt-12 md:grid-cols-4">
          <Reveal className="md:col-span-2">
            <p className="max-w-xl text-[17px] leading-relaxed text-muted">{p.description}</p>
          </Reveal>
          <Reveal delay={80}>
            <Contribution p={p} compact />
            <div className="mt-4"><TechList p={p} max={6} /></div>
          </Reveal>
          <Reveal delay={160} className="flex flex-col items-start gap-5 md:items-end">
            {p.metrics.length > 0 && (
              <dl className="flex gap-6">
                {p.metrics.map((m) => (
                  <div key={m.label} className="flex flex-col-reverse">
                    <dt className="mono text-muted">{m.label}</dt>
                    <dd className="text-3xl font-medium tracking-tight">{m.value}</dd>
                  </div>
                ))}
              </dl>
            )}
            {explore}
          </Reveal>
        </div>
      </section>
    )
  }

  // experimental / product: side-by-side
  return (
    <section id={`chapter-${p.id}`} aria-labelledby={`t-${p.id}`} className="py-20 md:py-24">
      <div className="wrap">
        {header}
        <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_1.55fr] lg:gap-14">
          <div className="lg:sticky lg:top-24 lg:self-start">
            <MaskLines as="h3" className="display text-[clamp(2.3rem,4.8vw,4.8rem)]" lines={[<span id={`t-${p.id}`}>{p.title}</span>]} />
            <Reveal delay={100}>
              <p className="mt-5 text-xl leading-snug tracking-tight">{p.tagline}</p>
              <p className="mt-4 text-[16px] leading-relaxed text-muted">{p.description}</p>
              <ProjectBadges p={p} className="mt-6" />
              <div className="mt-6 grid gap-4 border-t border-line pt-5">
                <Contribution p={p} compact />
                <TechList p={p} />
              </div>
              <p className="mono mt-6 text-muted">{p.interaction}</p>
              <div className="mt-6">{explore}</div>
            </Reveal>
          </div>
          <Reveal delay={120} className="border border-line">
            <ProjectVisual p={p} />
          </Reveal>
        </div>
      </div>
    </section>
  )
}
