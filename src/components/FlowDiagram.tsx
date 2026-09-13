import { Fragment, type CSSProperties } from 'react'
import { Reveal } from './Reveal'

/**
 * Architecture / workflow flow. Horizontal on wide screens, vertical on narrow ones.
 * Also the no-WebGL stand-in for the 3D scenes, so the system story survives without a GPU.
 */
export function FlowDiagram({
  steps,
  active = -1,
  accent = 'var(--green-lit)',
  vertical = false,
  className = '',
  onSelect,
  label = 'System flow',
}: {
  steps: string[]
  active?: number
  accent?: string
  vertical?: boolean
  className?: string
  onSelect?: (i: number) => void
  label?: string
}) {
  return (
    <Reveal self={false} className={className}>
      <ol
        aria-label={label}
        className={`flex flex-col items-start ${vertical ? '' : 'md:flex-row md:flex-wrap md:items-center'}`}
      >
        {steps.map((s, i) => {
          const on = i <= active
          const inner = (
            <>
              <span className="opacity-45">{String(i + 1).padStart(2, '0')}</span>
              {s}
            </>
          )
          const cls = 'mono flex min-h-10 items-center gap-2 border px-3 py-2 text-left transition-colors duration-500'
          const style = { borderColor: on ? accent : 'var(--line)', color: i === active ? accent : undefined }
          return (
            <Fragment key={s + i}>
              <li className="reveal" style={{ '--d': `${i * 70}ms` } as CSSProperties} aria-current={i === active ? 'step' : undefined}>
                {onSelect ? (
                  <button type="button" onClick={() => onSelect(i)} aria-pressed={i === active} className={cls} style={style}>
                    {inner}
                  </button>
                ) : (
                  <span className={cls} style={style}>
                    {inner}
                  </span>
                )}
              </li>
              {i < steps.length - 1 && (
                <li
                  aria-hidden
                  className={`reveal ml-5 h-4 w-px ${vertical ? '' : 'md:ml-0 md:h-px md:w-6'}`}
                  style={{ '--d': `${i * 70 + 40}ms`, background: i < active ? accent : 'var(--line)' } as CSSProperties}
                />
              )}
            </Fragment>
          )
        })}
      </ol>
    </Reveal>
  )
}
