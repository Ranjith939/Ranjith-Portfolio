import { Check, RotateCcw } from 'lucide-react'
import { useState } from 'react'
import { projectById } from '../../data/projects'

const STEPS = projectById.revavote.workflow // NOMINATE → VERIFY → CANDIDATE → VOTE → RESULT
const CANDIDATES = ['Candidate A', 'Candidate B', 'Candidate C'] // placeholders — no real candidates
const ACCENT = '#5b6e9c'

/** A simulated election flow: choose, vote, confirm, see your result. No counts are invented. */
export function VoteFlow() {
  const [step, setStep] = useState(2)
  const [choice, setChoice] = useState<string | null>(null)
  const [confirming, setConfirming] = useState(false)

  const reset = () => {
    setStep(2)
    setChoice(null)
    setConfirming(false)
  }

  return (
    <div className="grid h-full bg-paper md:grid-cols-[210px_1fr]">
      <ol className="flex gap-0 overflow-x-auto border-b border-line p-3 md:flex-col md:border-b-0 md:border-r md:p-5" aria-label="Election workflow">
        {STEPS.map((s, i) => {
          const done = i < step
          const on = i === step
          return (
            <li key={s} aria-current={on ? 'step' : undefined} className="flex shrink-0 items-center gap-3 py-1.5 pr-4 md:pr-0">
              <span
                className="grid h-6 w-6 place-items-center border font-mono text-[10px] transition-colors duration-500"
                style={{ background: done ? ACCENT : 'transparent', borderColor: done || on ? ACCENT : 'var(--line)', color: done ? '#fff' : on ? ACCENT : 'var(--muted)' }}
              >
                {done ? <Check size={12} aria-hidden /> : i + 1}
              </span>
              <span className="mono" style={{ color: on ? ACCENT : done ? 'var(--ink)' : 'var(--muted)' }}>{s}</span>
            </li>
          )
        })}
      </ol>

      <div className="flex min-h-[340px] flex-col p-5 md:p-8" aria-live="polite">
        <p className="mono text-muted">Simulation · student election</p>

        {step === 2 && (
          <div className="mt-4 flex flex-1 flex-col">
            <p className="text-2xl font-medium tracking-tight">Nominations verified. Candidates are listed.</p>
            <p className="mt-2 text-muted">Nominate and verify happen earlier in the workflow.</p>
            <button type="button" className="btn btn-solid mt-auto self-start" onClick={() => setStep(3)}>Open ballot</button>
          </div>
        )}

        {step === 3 && (
          <div className="mt-4 flex flex-1 flex-col">
            <fieldset>
              <legend className="text-2xl font-medium tracking-tight">Choose a candidate</legend>
              <div className="mt-4 grid gap-2">
                {CANDIDATES.map((c) => (
                  <label key={c} className="flex min-h-12 cursor-pointer items-center justify-between border px-4 transition-colors"
                    style={{ borderColor: choice === c ? ACCENT : 'var(--line)', background: choice === c ? 'rgba(91,110,156,.08)' : undefined }}>
                    <span className="flex items-center gap-3">
                      <input type="radio" name="candidate" value={c} checked={choice === c} onChange={() => { setChoice(c); setConfirming(false) }} className="accent-[#5b6e9c]" />
                      {c}
                    </span>
                    <span className="mono text-muted">Demo</span>
                  </label>
                ))}
              </div>
            </fieldset>
            {!confirming ? (
              <button type="button" className="btn btn-solid mt-6 self-start" disabled={!choice} onClick={() => setConfirming(true)}>Vote</button>
            ) : (
              <div className="mt-6 flex flex-wrap items-center gap-3 border-l-2 pl-4" style={{ borderColor: ACCENT }}>
                <p className="w-full">Confirm your vote for <strong className="font-medium">{choice}</strong>?</p>
                <button type="button" className="btn btn-solid" onClick={() => setStep(4)}>Confirm</button>
                <button type="button" className="btn" onClick={() => setConfirming(false)}>Back</button>
              </div>
            )}
          </div>
        )}

        {step === 4 && (
          <div className="mt-4 flex flex-1 flex-col">
            <span className="grid h-12 w-12 place-items-center text-white" style={{ background: ACCENT }}><Check aria-hidden /></span>
            <p className="mt-5 text-2xl font-medium tracking-tight">Vote recorded.</p>
            <dl className="mt-4 grid max-w-sm grid-cols-2 gap-y-2 border-t border-line pt-4">
              <dt className="mono text-muted">Your selection</dt><dd>{choice}</dd>
              <dt className="mono text-muted">Ballots here</dt><dd>1 · this simulation</dd>
            </dl>
            <p className="mt-4 text-sm text-muted">Illustrative flow. No real vote counts or results are shown.</p>
            <button type="button" className="btn mt-auto self-start" onClick={reset}><RotateCcw size={14} aria-hidden /> Run again</button>
          </div>
        )}
      </div>
    </div>
  )
}
