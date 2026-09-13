import { useEffect, useRef, useState } from 'react'
import { prefersReducedMotion } from '../hooks/useReducedMotion'

const STEPS = [
  ['SYSTEM', 'INITIALIZING'],
  ['SIGNALS', 'CONNECTED'],
  ['SYSTEMS', 'ONLINE'],
  ['INTERFACES', 'READY'],
  ['RANJITH', ''],
] as const

/** Boot sequence, under ~2s, skippable with click, Esc, Enter or Space. */
export function Loader({ onDone }: { onDone: () => void }) {
  const reduced = prefersReducedMotion()
  const [step, setStep] = useState(reduced ? STEPS.length - 1 : 0)
  const [leaving, setLeaving] = useState(false)
  const done = useRef(false)
  const skip = useRef(() => {})

  useEffect(() => {
    const finish = () => {
      if (done.current) return
      done.current = true
      setLeaving(true)
      setTimeout(onDone, reduced ? 150 : 520)
    }
    const stepMs = 240
    const timers = reduced
      ? [setTimeout(finish, 450)]
      : [...STEPS.map((_, i) => setTimeout(() => setStep(i), i * stepMs)), setTimeout(finish, STEPS.length * stepMs + 180)]
    const key = (e: KeyboardEvent) => ['Escape', 'Enter', ' '].includes(e.key) && finish()
    addEventListener('keydown', key)
    skip.current = finish
    return () => {
      timers.forEach(clearTimeout)
      removeEventListener('keydown', key)
    }
  }, [onDone, reduced])

  const pct = Math.round(((step + 1) / STEPS.length) * 100)
  return (
    <div
      role="status"
      aria-live="polite"
      className="dark fixed inset-0 z-[80] flex flex-col justify-between p-[var(--gutter)] transition-[clip-path] duration-[520ms]"
      style={{
        clipPath: leaving ? 'inset(0 0 100% 0)' : 'inset(0 0 0% 0)',
        transitionTimingFunction: 'var(--ease-io)',
      }}
    >
      <div className="mono flex justify-between text-on-dark-muted">
        <span>ranjith.sys</span>
        <span>{String(pct).padStart(3, '0')}%</span>
      </div>

      <div className="font-mono text-[clamp(1.6rem,6vw,4.5rem)] font-medium uppercase leading-[1] tracking-tight">
        <p className={step === STEPS.length - 1 ? 'font-sans text-[1.6em] font-semibold tracking-[-0.05em]' : ''}>{STEPS[step][0]}</p>
        <p className="text-green-lit">{STEPS[step][1]}&nbsp;</p>
      </div>

      <div className="flex items-end justify-between gap-6">
        <div className="h-px flex-1 bg-line-dark">
          <div className="h-px bg-green-lit transition-[width] duration-300" style={{ width: `${pct}%` }} />
        </div>
        <button type="button" className="btn on-dark" onClick={() => skip.current()}>
          Skip intro
        </button>
      </div>
    </div>
  )
}
