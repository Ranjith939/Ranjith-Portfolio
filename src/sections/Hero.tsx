import { lazy, useRef } from 'react'
import { SceneMount } from '../components/SceneMount'
import { site } from '../data/site'
import { scrollToId } from '../utils/router'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { useScrollProgress } from '../hooks/useScrollProgress'

const HeroSystem = lazy(() => import('../scenes/HeroSystem'))

const STAGES = [
  ['DATA', 'Raw readings from the physical world.'],
  ['SIGNAL', 'Measured, transmitted, made legible.'],
  ['MODEL', 'Patterns become predictions.'],
  ['INTERFACE', 'Information people can act on.'],
  ['ACTION', 'Decisions return to the real world.'],
] as const

export function Hero({ ready }: { ready: boolean }) {
  const story = useRef<HTMLElement>(null)
  const { progress, stage } = useScrollProgress(story, STAGES.length)
  const reduced = useReducedMotion()

  return (
    <section id="top" ref={story} className="story h-[320vh] md:h-[360vh]" aria-label="Introduction">
      <div className="story-stage">
        <SceneMount className="absolute inset-0" label="An abstract system that reorganises from data into signal, model, interface and action as you scroll" fallback={<HeroFallback stage={stage} />}>
          <HeroSystem progress={progress} reduced={reduced} />
        </SceneMount>

        {/* top metadata */}
        <div className="hero-top wrap pointer-events-none relative flex justify-between pt-20 md:pt-24">
          <p className="mono text-muted">{site.coordinates}</p>
          <p className="mono hidden text-muted md:block">Systems in motion — index 00</p>
        </div>

        {/* stage rail */}
        <ol className="stage-rail pointer-events-none absolute inset-x-0 top-[20vh]" aria-label="System stages">
          {STAGES.map(([name, line], i) => (
            <li key={name} className="wrap flex items-start gap-3 py-1.5 transition-opacity duration-500" style={{ opacity: i === stage ? 1 : 0.32 }} aria-current={i === stage ? 'step' : undefined}>
              <span className="mono w-6 text-muted">{String(i + 1).padStart(2, '0')}</span>
              <span>
                <span className="mono block">{name}</span>
                <span className={`block max-w-[15rem] overflow-hidden text-[13px] leading-snug text-muted transition-[max-height] duration-500 ${i === stage ? 'max-h-10' : 'max-h-0'}`}>{line}</span>
              </span>
            </li>
          ))}
        </ol>

        <div className="wrap pointer-events-none absolute inset-x-0 bottom-0 pb-8 md:pb-12">
          {/* mobile stage readout */}
          <p className="stage-readout mono mb-5 flex items-center gap-2" aria-live="polite">
            <span className="h-1.5 w-1.5 rounded-full bg-green" />
            {String(stage + 1).padStart(2, '0')} / {STAGES[stage][0]}
          </p>

          <h1 className={`display text-[clamp(2.1rem,min(8.2vw,13.5svh),9.2rem)] ${ready ? 'is-in' : ''}`}>
            {['I build systems', 'where software', 'meets the real world.'].map((l, i) => (
              <span key={l} className="mask">
                <span style={{ '--d': `${150 + i * 110}ms` } as React.CSSProperties}>{l}</span>
              </span>
            ))}
          </h1>

          <div className={`reveal mt-6 grid gap-6 md:mt-10 md:grid-cols-[1fr_auto] md:items-end ${ready ? 'is-in' : ''}`} style={{ '--d': '600ms' } as React.CSSProperties}>
            <p className="mono text-[12px] tracking-[0.18em]">AI / Software / Hardware / Systems</p>
            <ul className="hero-meta mono grid grid-cols-2 gap-x-8 gap-y-1 text-muted md:text-right">
              <li>{site.location}</li>
              <li>AI/ML Undergraduate</li>
              <li>{site.roles[0]}</li>
              <li>{site.roles[1]}</li>
            </ul>
          </div>

          <button type="button" onClick={() => scrollToId('work')} className="pointer-events-auto mt-6 flex min-h-11 items-center gap-3 md:mt-8">
            <span className="h-px w-10 bg-ink" style={{ transform: `scaleX(${0.3 + stage * 0.175})`, transformOrigin: 'left', transition: 'transform .6s var(--ease-out)' }} />
            <span className="mono text-muted">{stage < STAGES.length - 1 ? 'Scroll — transform the system' : 'Enter the work ↓'}</span>
          </button>
        </div>
      </div>
    </section>
  )
}

/** No-WebGL version of the hero object: the same five organisations, drawn in SVG. */
function HeroFallback({ stage }: { stage: number }) {
  const g = (i: number) => ({ style: { opacity: stage === i ? 1 : 0, transition: 'opacity .7s' } })
  const dots = Array.from({ length: 81 }, (_, i) => [i % 9, Math.floor(i / 9)])
  return (
    <div className="flex h-full w-full items-start justify-center pt-[16vh] md:items-center md:justify-end md:pr-[18vw] md:pt-0">
      <svg viewBox="-110 -110 220 220" className="w-[min(70vw,440px)] text-ink" aria-hidden fill="currentColor" stroke="currentColor">
        <circle r="104" fill="none" strokeWidth=".5" opacity=".3" />
        <g {...g(0)}>{dots.map(([u, v]) => <rect key={`${u}${v}`} x={(u - 4) * 18 - 1.5} y={(v - 4) * 18 - 1.5} width="3" height="3" stroke="none" />)}</g>
        <g {...g(1)} fill="none" strokeWidth="1">
          {[-48, -24, 0, 24, 48].map((y, j) => <path key={y} d={`M-80 ${y} ${Array.from({ length: 17 }, (_, i) => `L${-80 + i * 10} ${y + Math.sin(i * 0.8 + j) * 9}`).join(' ')}`} />)}
        </g>
        <g {...g(2)} strokeWidth=".4">
          {[-60, -20, 20, 60].map((x, l) => Array.from({ length: 6 - l }, (_, k) => <circle key={`${l}${k}`} cx={x} cy={(k - (5 - l) / 2) * 20} r="3" stroke="none" />))}
          {[-60, -20, 20].map((x, l) => Array.from({ length: 6 - l }, (_, a) => Array.from({ length: 5 - l }, (_, b) => <line key={`${l}${a}${b}`} x1={x} y1={(a - (5 - l) / 2) * 20} x2={x + 40} y2={(b - (4 - l) / 2) * 20} opacity=".35" />)))}
        </g>
        <g {...g(3)} fill="none" strokeWidth="1">
          <rect x="-80" y="-60" width="30" height="120" />
          <rect x="-40" y="-60" width="120" height="70" />
          <rect x="-40" y="20" width="36" height="40" />
          <rect x="2" y="20" width="36" height="40" />
          <rect x="44" y="20" width="36" height="40" />
        </g>
        <g {...g(4)} fill="none" strokeWidth="1.2">
          <circle r="60" strokeDasharray="6 6" strokeWidth="8" opacity=".85" />
          <circle r="36" />
          <circle r="12" fill="currentColor" />
          <line x1="12" y1="-8" x2="92" y2="-60" strokeWidth="3" />
        </g>
      </svg>
    </div>
  )
}
