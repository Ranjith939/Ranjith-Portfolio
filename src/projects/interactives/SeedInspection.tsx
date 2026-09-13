import { Play, RotateCcw } from 'lucide-react'
import { lazy, useEffect, useRef, useState } from 'react'
import { SceneMount } from '../../components/SceneMount'
import { projectById } from '../../data/projects'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { CHECKPOINT_X, ROVER_START, type RoverSim } from '../../scenes/roverConfig'

const RoverScene = lazy(() => import('../../scenes/RoverScene'))
const WORKFLOW = projectById.seed.workflow // MOVE CHECKPOINT CAPTURE ANALYSE DECIDE SPRAY/SKIP CONTINUE

interface Step {
  wf: number
  cp: number
  status: string
  title: string
  ms: number
  inspect?: boolean
  detect?: boolean
  spray?: boolean
  panel?: 'scan' | 'detect'
  tone?: 'clear' | 'alert'
}

const SEQ: Step[] = [
  { wf: 0, cp: 3, status: 'MOVING', title: 'To checkpoint 04', ms: 2100 },
  { wf: 2, cp: 3, status: 'CHECKPOINT 04', title: 'Capture', inspect: true, ms: 1200 },
  { wf: 5, cp: 3, status: 'CHECKPOINT 04', title: 'Clear — skip', tone: 'clear', ms: 1400 },
  { wf: 0, cp: 4, status: 'MOVING', title: 'To checkpoint 05', ms: 1500 },
  { wf: 2, cp: 4, status: 'CHECKPOINT 05', title: 'Visual inspection', inspect: true, panel: 'scan', ms: 1900 },
  { wf: 3, cp: 4, status: 'CHECKPOINT 05', title: 'Pest activity detected', inspect: true, detect: true, panel: 'detect', tone: 'alert', ms: 1700 },
  { wf: 4, cp: 4, status: 'CHECKPOINT 05', title: 'Action required', detect: true, panel: 'detect', tone: 'alert', ms: 1300 },
  { wf: 5, cp: 4, status: 'CHECKPOINT 05', title: 'Targeted spray', detect: true, spray: true, tone: 'alert', ms: 2200 },
  { wf: 6, cp: 5, status: 'CONTINUING', title: 'Route continues', ms: 1600 },
]

/** RUN INSPECTION drives the rover through the SEED workflow. Simulation only — no detection data. */
export function SeedInspection({ tall = false }: { tall?: boolean }) {
  const reduced = useReducedMotion()
  const sim = useRef<RoverSim>({ x: ROVER_START, inspect: false, detect: false, spray: false, snap: false })
  const [i, setI] = useState(-1) // -1 idle, SEQ.length done
  const timer = useRef(0)

  useEffect(() => () => clearTimeout(timer.current), [])

  useEffect(() => {
    const s = SEQ[i]
    Object.assign(sim.current, s
      ? { x: CHECKPOINT_X[s.cp] - 0.6, inspect: !!s.inspect, detect: !!s.detect, spray: !!s.spray }
      : { inspect: false, detect: false, spray: false })
    if (i >= 0 && i < SEQ.length) timer.current = window.setTimeout(() => setI(i + 1), s.ms)
  }, [i])

  const run = () => {
    clearTimeout(timer.current)
    Object.assign(sim.current, { x: ROVER_START, snap: true })
    setI(0)
  }

  const s = SEQ[i]
  const done = i >= SEQ.length
  const cp = s?.cp ?? (done ? 5 : -1)

  return (
    <div className={`relative w-full overflow-hidden bg-paper-2 ${tall ? 'h-[82svh] min-h-[560px]' : 'h-[70svh] min-h-[520px]'}`}>
      <SceneMount className="absolute inset-0" label="A rover drives between crop rows, stopping at checkpoints to inspect and spray" fallback={<RoverFallback cp={cp} step={s} />}>
        <RoverScene sim={sim} reduced={reduced} />
      </SceneMount>

      {/* HUD */}
      <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-4 p-4 md:p-6">
        <div aria-live="polite">
          <p className="mono text-muted">SEED rover · simulation</p>
          <p className="mono mt-3 flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full" style={{ background: s?.tone === 'alert' ? 'var(--amber)' : 'var(--green)' }} />
            {s ? s.status : done ? 'INSPECTION RUN COMPLETE' : 'READY'}
          </p>
          <p className="mt-1 text-2xl font-medium tracking-tight md:text-4xl" style={{ color: s?.tone === 'alert' ? '#9a6414' : undefined }}>
            {s ? s.title : done ? 'Every checkpoint visited.' : 'Run an inspection.'}
          </p>
        </div>
        <AnalysisPanel step={s} />
      </div>

      {/* workflow + control */}
      <div className="absolute inset-x-0 bottom-0 flex flex-col gap-3 bg-gradient-to-t from-paper via-paper/85 to-transparent p-4 pt-10 md:flex-row md:items-end md:justify-between md:p-6">
        <ol className="flex flex-wrap gap-1" aria-label="SEED workflow">
          {WORKFLOW.map((w, k) => (
            <li key={w} aria-current={s?.wf === k ? 'step' : undefined}
              className="mono border px-2 py-1 text-[10px] transition-colors duration-300"
              style={{ borderColor: s?.wf === k ? 'var(--ink)' : 'var(--line)', background: s?.wf === k ? 'var(--ink)' : 'transparent', color: s?.wf === k ? 'var(--paper)' : undefined }}>
              {w}
            </li>
          ))}
        </ol>
        <button type="button" className="btn btn-solid shrink-0 self-start md:self-auto" onClick={run} disabled={i >= 0 && !done}>
          {done ? <RotateCcw size={14} aria-hidden /> : <Play size={14} aria-hidden />}
          {done ? 'Run again' : 'Run inspection'}
        </button>
      </div>
    </div>
  )
}

/** Simulated captured frame. Illustrative only: no model, no confidence values. */
function AnalysisPanel({ step }: { step?: Step }) {
  const show = !!step?.panel
  const detect = step?.panel === 'detect'
  return (
    <div className="absolute right-4 top-32 w-[min(52vw,260px)] border border-line bg-paper/95 transition-all duration-500 md:right-6 md:top-6"
      style={{ opacity: show ? 1 : 0, transform: show ? 'none' : 'translateY(-8px)' }} aria-hidden={!show}>
      <p className="mono flex justify-between border-b border-line px-2.5 py-1.5 text-[10px]">
        <span>Capture · CP 05</span>
        <span className={detect ? 'text-amber' : 'text-muted'}>{detect ? 'Flagged' : 'Scanning'}</span>
      </p>
      <div className="relative aspect-[4/3] overflow-hidden bg-[#dfe3cf]">
        <svg viewBox="0 0 160 120" className="absolute inset-0 h-full w-full">
          <path d="M20 100 C40 30, 110 10, 145 20 C130 60, 90 105, 20 100Z" fill="#6f9a52" />
          <path d="M20 100 C60 70, 100 45, 145 20" stroke="#4d7338" strokeWidth="1.5" fill="none" />
          {[[98, 52], [104, 58], [93, 60], [101, 64]].map(([x, y]) => <ellipse key={x + y} cx={x} cy={y} rx="2.4" ry="1.6" fill="#2b2a20" />)}
          {detect && <rect x="84" y="44" width="30" height="28" fill="none" stroke="#c98b2b" strokeWidth="1.5" />}
          {detect && <text x="84" y="40" fontSize="7" fill="#9a6414" fontFamily="IBM Plex Mono, monospace">PEST ACTIVITY</text>}
        </svg>
        {!detect && show && <span className="absolute inset-x-0 h-px bg-green" style={{ animation: 'scan 1.2s linear infinite' }} />}
        <style>{'@keyframes scan{from{top:0}to{top:100%}}'}</style>
      </div>
      <p className="px-2.5 py-1.5 font-mono text-[9px] leading-snug text-muted">Simulated frame — illustrative, not model output.</p>
    </div>
  )
}

function RoverFallback({ cp, step }: { cp: number; step?: Step }) {
  const x = cp < 0 ? 22 : 8 + cp * 17
  return (
    <svg viewBox="0 0 100 60" className="h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden>
      {[18, 26, 34, 42].map((y) => (
        <line key={y} x1="0" x2="100" y1={y < 30 ? y : y + 4} y2={y < 30 ? y : y + 4} stroke="#5d8c48" strokeWidth="2.2" strokeDasharray="1.2 1" />
      ))}
      {CHECKPOINT_X.map((_, k) => <line key={k} x1={8 + k * 17} x2={8 + k * 17} y1="28" y2="36" stroke="#141412" strokeWidth=".3" />)}
      <rect x={x - 3} y="29.5" width="6" height="5" fill={step?.tone === 'alert' ? '#c98b2b' : '#141412'} style={{ transition: 'x 1.2s' }} />
    </svg>
  )
}
