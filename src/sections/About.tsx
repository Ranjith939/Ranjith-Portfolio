import { ArrowUpRight } from 'lucide-react'
import { MaskLines, Reveal } from '../components/Reveal'
import { experience, site, timeline, workAreas } from '../data/site'
import { useInView } from '../hooks/useInView'

export function About() {
  return (
    <section id="about" aria-labelledby="about-title" className="py-24 md:py-36">
      <div className="wrap">
        <Reveal className="flex items-center gap-4">
          <span className="mono">10 — About</span>
          <span className="rule flex-1" />
        </Reveal>

        <div className="mt-12 grid gap-12 md:mt-16 lg:grid-cols-[minmax(300px,0.85fr)_1.15fr] lg:gap-20">
          <Portrait />

          <div>
            <MaskLines as="h2" className="display text-[clamp(2.6rem,6.2vw,6.6rem)]" lines={[<span id="about-title">Between the screen</span>, <span className="text-green">and the sensor.</span>]} />
            <Reveal delay={120} className="mt-10 max-w-2xl space-y-5 text-[clamp(1.1rem,1.5vw,1.35rem)] leading-relaxed">
              <p>
                I am a Computer Science / AI &amp; ML undergraduate interested in the space between software, intelligent systems and the physical world.
              </p>
              <p className="text-muted">
                I enjoy building products where interfaces connect to data, models connect to decisions, and software connects to hardware.
              </p>
            </Reveal>

            <div className="mt-12 grid gap-10 border-t border-line pt-8 sm:grid-cols-2">
              <Reveal>
                <p className="mono text-muted">I work across</p>
                <ul className="mt-3 space-y-1.5 text-[17px]">
                  {workAreas.map((w) => <li key={w}>{w}</li>)}
                </ul>
              </Reveal>
              <Reveal delay={80} className="space-y-7">
                <div>
                  <p className="mono text-muted">Current role</p>
                  <p className="mt-2 text-[17px]">Product &amp; Technology</p>
                  <p className="text-muted">CropNow / CropDesk</p>
                </div>
                <div>
                  <p className="mono text-muted">Education</p>
                  <p className="mt-2 text-[17px]">{site.education.degree}</p>
                  <p className="text-muted">{site.education.school} · {site.education.years}</p>
                </div>
                {site.resume && (
                  <a className="btn" href={site.resume} target="_blank" rel="noreferrer">
                    View resume <ArrowUpRight size={14} aria-hidden />
                  </a>
                )}
              </Reveal>
            </div>
          </div>
        </div>

        <Experience />
        <Timeline />
      </div>
    </section>
  )
}

/** Portrait inside a system panel: framed, labelled, revealed by a scan. */
function Portrait() {
  const [ref, inView] = useInView<HTMLDivElement>({ once: true, threshold: 0.25 })
  return (
    <figure ref={ref} className="relative mx-auto w-full max-w-[460px] self-start lg:sticky lg:top-24 lg:max-w-none">
      <div className="mono flex justify-between border border-b-0 border-line px-3 py-2 text-muted">
        <span>Subject_01 · Ranjith</span>
        <span className="flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-green" /> Building</span>
      </div>
      <div className="relative overflow-hidden border border-line bg-paper-3">
        <img
          src={site.portrait}
          alt="Portrait of Ranjith Kumar Reddy Muthumala"
          loading="lazy"
          width={900}
          height={1200}
          className="block aspect-[3/4] w-full object-cover object-[50%_20%] transition-[clip-path,filter] duration-[1600ms]"
          style={{ clipPath: inView ? 'inset(0 0 0 0)' : 'inset(0 0 100% 0)', filter: inView ? 'grayscale(0)' : 'grayscale(1)', transitionTimingFunction: 'var(--ease-io)' }}
        />
        {/* scan line + system grid */}
        <span aria-hidden className="absolute inset-x-0 h-px bg-green-lit transition-[top,opacity] duration-[1600ms]" style={{ top: inView ? '100%' : '0%', opacity: inView ? 0 : 1, transitionTimingFunction: 'var(--ease-io)' }} />
        <svg aria-hidden className="pointer-events-none absolute inset-0 h-full w-full" preserveAspectRatio="none" viewBox="0 0 100 100">
          {[25, 50, 75].map((v) => <line key={`v${v}`} x1={v} x2={v} y1="0" y2="100" stroke="rgba(255,255,255,.14)" strokeWidth=".2" vectorEffect="non-scaling-stroke" />)}
          {[33, 66].map((v) => <line key={`h${v}`} y1={v} y2={v} x1="0" x2="100" stroke="rgba(255,255,255,.14)" strokeWidth=".2" vectorEffect="non-scaling-stroke" />)}
        </svg>
        {['left-2 top-2 border-l border-t', 'right-2 top-2 border-r border-t', 'left-2 bottom-2 border-l border-b', 'right-2 bottom-2 border-r border-b'].map((c) => (
          <span key={c} aria-hidden className={`absolute h-4 w-4 border-white/80 ${c}`} />
        ))}
      </div>
      <figcaption className="mono grid grid-cols-2 border border-t-0 border-line px-3 py-2 text-muted">
        <span>{site.location}</span>
        <span className="text-right">{site.coordinates}</span>
      </figcaption>
    </figure>
  )
}

function Experience() {
  return (
    <div className="mt-24 md:mt-32">
      <Reveal className="flex items-center gap-4">
        <h3 className="mono">Experience</h3>
        <span className="rule flex-1" />
      </Reveal>
      <ol className="mt-6">
        {experience.map((e, i) => (
          <Reveal as="li" key={e.role} delay={i * 80} className="grid gap-4 border-b border-line py-8 md:grid-cols-[1fr_1.2fr_1.6fr]">
            <div>
              <p className="mono text-muted">{e.period}</p>
              <p className="mt-1 text-lg">{e.company}</p>
            </div>
            <p className="text-2xl font-medium tracking-tight">{e.role}</p>
            <div>
              <p className="text-muted">{e.summary}</p>
              {e.points.length > 0 && (
                <ul className="mt-4 flex flex-wrap gap-1.5">
                  {e.points.map((pt) => <li key={pt} className="chip">{pt}</li>)}
                </ul>
              )}
            </div>
          </Reveal>
        ))}
      </ol>
    </div>
  )
}

function Timeline() {
  return (
    <Reveal self={false} className="mt-20 md:mt-28">
      <div className="relative">
        <svg aria-hidden className="absolute left-0 top-[7px] h-px w-full overflow-visible" preserveAspectRatio="none" viewBox="0 0 100 1">
          <line x1="0" x2="100" y1=".5" y2=".5" stroke="var(--ink)" strokeWidth="1" vectorEffect="non-scaling-stroke" className="draw" style={{ '--len': 100 } as React.CSSProperties} pathLength={100} />
        </svg>
        <ol className="relative grid grid-cols-4" aria-label="Timeline">
          {timeline.map((t, i) => (
            <li key={t.year} className="reveal" style={{ '--d': `${200 + i * 150}ms` } as React.CSSProperties}>
              <span className={`block h-[15px] w-[15px] rounded-full border border-ink ${i === timeline.length - 1 ? 'bg-paper' : i === 2 ? 'bg-green' : 'bg-ink'}`} />
              <p className="mt-4 text-[clamp(1.6rem,3.5vw,3rem)] font-medium tracking-tight">{t.year}</p>
              <p className="mono text-muted">{t.label}</p>
            </li>
          ))}
        </ol>
      </div>
    </Reveal>
  )
}
