import { useEffect, useRef, useState } from 'react'
import { projectById } from '../../data/projects'
import { prefersReducedMotion } from '../../hooks/useReducedMotion'

type NodeId = 'A' | 'B' | 'C' | 'D'
const NODES: Record<NodeId, { x: number; y: number; label: string }> = {
  A: { x: 80, y: 180, label: 'NODE A' },
  B: { x: 300, y: 70, label: 'NODE B' },
  C: { x: 300, y: 290, label: 'NODE C' },
  D: { x: 520, y: 180, label: 'DESTINATION' },
}
const EDGES: [NodeId, NodeId][] = [
  ['A', 'B'],
  ['A', 'C'],
  ['B', 'D'],
  ['C', 'D'],
  ['B', 'C'],
]
const ACCENT = '#7fc4c6'

/** Sender → relay → destination. A relay can be taken offline; the next packet routes around it. */
export function SankethaNetwork({ compact = false }: { compact?: boolean }) {
  const [offline, setOffline] = useState<Set<NodeId>>(new Set())
  const [route, setRoute] = useState<NodeId[]>([])
  const [log, setLog] = useState<string[]>(['NETWORK READY · NO INTERNET REQUIRED'])
  const [sending, setSending] = useState(false)
  const packet = useRef<SVGGElement>(null)
  const count = useRef(0)
  const raf = useRef(0)

  useEffect(() => () => cancelAnimationFrame(raf.current), [])

  const push = (...lines: string[]) => setLog((l) => [...lines.reverse(), ...l].slice(0, 5))

  const toggle = (id: NodeId) => {
    if (id === 'A' || id === 'D' || sending) return
    const next = new Set(offline)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    push(`${NODES[id].label} ${next.has(id) ? 'UNAVAILABLE' : 'BACK ONLINE'}`)
    setOffline(next)
    setRoute([])
  }

  const send = () => {
    const via: NodeId | undefined = !offline.has('B') ? 'B' : !offline.has('C') ? 'C' : undefined
    const n = String(++count.current).padStart(2, '0')
    if (!via) {
      push(`PACKET ${n} · NO ROUTE AVAILABLE — BRING A RELAY BACK ONLINE`)
      setRoute([])
      return
    }
    const path: NodeId[] = ['A', via, 'D']
    setRoute(path)
    if (via === 'C') push('NODE B UNAVAILABLE · REROUTING', `PACKET ${n} · A → C → DESTINATION`)
    else push(`PACKET ${n} · A → B → DESTINATION`)

    const el = packet.current
    const done = () => {
      setSending(false)
      push(`PACKET ${n} · DELIVERED`)
    }
    if (!el || prefersReducedMotion()) {
      el?.setAttribute('transform', `translate(${NODES.D.x} ${NODES.D.y})`)
      return done()
    }
    setSending(true)
    const pts = path.map((id) => NODES[id])
    const dur = 1500
    const t0 = performance.now()
    const step = (now: number) => {
      const t = Math.min(1, (now - t0) / dur)
      const seg = Math.min(pts.length - 2, Math.floor(t * (pts.length - 1)))
      const f = t * (pts.length - 1) - seg
      const e = f < 0.5 ? 2 * f * f : 1 - (-2 * f + 2) ** 2 / 2
      const x = pts[seg].x + (pts[seg + 1].x - pts[seg].x) * e
      const y = pts[seg].y + (pts[seg + 1].y - pts[seg].y) * e
      el.setAttribute('transform', `translate(${x} ${y})`)
      if (t < 1) raf.current = requestAnimationFrame(step)
      else done()
    }
    raf.current = requestAnimationFrame(step)
  }

  const onRoute = (a: NodeId, b: NodeId) => {
    const i = route.indexOf(a)
    return i >= 0 && (route[i + 1] === b || route[i - 1] === b)
  }
  const metrics = projectById.sanketha.metrics

  return (
    <div className="dark flex h-full flex-col bg-graphite text-on-dark">
      <div className="flex items-center justify-between border-b border-line-dark px-4 py-3">
        <span className="mono text-on-dark-muted">LoRa mesh · simulation</span>
        <span className="mono flex items-center gap-2" style={{ color: ACCENT }}>
          <span className="h-1.5 w-1.5 rounded-full" style={{ background: ACCENT }} /> offline network
        </span>
      </div>

      <div className={`relative flex-1 ${compact ? 'min-h-[260px]' : 'min-h-[340px]'}`}>
        <svg viewBox="0 0 600 360" className="absolute inset-0 h-full w-full" role="img" aria-label="Network of four radio nodes. Packets travel from node A to the destination through node B or node C.">
          <defs>
            <pattern id="sk-grid" width="30" height="30" patternUnits="userSpaceOnUse">
              <path d="M30 0H0V30" fill="none" stroke="rgba(236,233,225,.05)" />
            </pattern>
          </defs>
          <rect width="600" height="360" fill="url(#sk-grid)" />
          {EDGES.map(([a, b]) => {
            const dead = offline.has(a) || offline.has(b)
            const hot = onRoute(a, b)
            return (
              <line key={a + b} x1={NODES[a].x} y1={NODES[a].y} x2={NODES[b].x} y2={NODES[b].y}
                stroke={hot ? ACCENT : 'rgba(236,233,225,.22)'} strokeWidth={hot ? 1.6 : 1}
                strokeDasharray={dead ? '3 6' : hot ? '6 6' : undefined}
                style={hot ? { animation: 'dash .5s linear infinite' } : undefined} opacity={dead ? 0.35 : 1} />
            )
          })}
          {(Object.keys(NODES) as NodeId[]).map((id) => {
            const n = NODES[id]
            const down = offline.has(id)
            const relay = id === 'B' || id === 'C'
            return (
              <g key={id} transform={`translate(${n.x} ${n.y})`} opacity={down ? 0.45 : 1}
                onClick={() => toggle(id)} style={{ cursor: relay ? 'pointer' : undefined }}>
                {!down && [0, 1].map((k) => (
                  <circle key={k} r="16" fill="none" stroke={ACCENT} strokeWidth=".8"
                    style={{ transformBox: 'fill-box', transformOrigin: 'center', animation: `pulse-ring 2.4s ${k * 1.2 + (id.charCodeAt(0) % 3) * 0.3}s var(--ease-out) infinite` }} />
                ))}
                <circle r="14" fill="#111211" stroke={down ? '#c98b2b' : '#ece9e1'} strokeWidth="1.2" />
                <circle r="3.5" fill={down ? '#c98b2b' : ACCENT} />
                {down && <path d="M-6 -6L6 6M6 -6L-6 6" stroke="#c98b2b" strokeWidth="1.4" />}
                <text y={id === 'C' ? 36 : -26} textAnchor="middle" fill="#ece9e1" fontSize="11" fontFamily="IBM Plex Mono, monospace" letterSpacing="1">{n.label}</text>
                <text y={id === 'C' ? 50 : -40 + 28 + 42} textAnchor="middle" fill="#9b988f" fontSize="9" fontFamily="IBM Plex Mono, monospace" letterSpacing="1" opacity={relay ? 1 : 0}>
                  {down ? 'OFFLINE' : 'ESP32 · RELAY'}
                </text>
              </g>
            )
          })}
          <g ref={packet} transform={`translate(${NODES.A.x} ${NODES.A.y})`} opacity={route.length ? 1 : 0}>
            <rect x="-6" y="-6" width="12" height="12" fill={ACCENT} transform="rotate(45)" />
          </g>
        </svg>
      </div>

      <div className="grid gap-4 border-t border-line-dark p-4 md:grid-cols-[auto_1fr]">
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn btn-solid" onClick={send} disabled={sending}>
            Send message
          </button>
          {(['B', 'C'] as NodeId[]).map((id) => (
            <button key={id} type="button" className="btn on-dark" onClick={() => toggle(id)} aria-pressed={offline.has(id)} disabled={sending}>
              Node {id}: {offline.has(id) ? 'offline' : 'online'}
            </button>
          ))}
        </div>
        <ol className="font-mono text-[11px] leading-relaxed text-on-dark-muted" aria-live="polite" aria-label="Network log">
          {log.slice(0, compact ? 2 : 4).map((l, i) => (
            <li key={l + i} style={{ opacity: 1 - i * 0.25, color: i === 0 ? ACCENT : undefined }}>
              {l}
            </li>
          ))}
        </ol>
      </div>

      <dl className="grid grid-cols-3 border-t border-line-dark">
        {metrics.map((m) => (
          <div key={m.label} className="flex flex-col-reverse border-r border-line-dark px-4 py-3 last:border-r-0">
            <dt className="mono text-[10px] text-on-dark-muted">{m.label}</dt>
            <dd className="mono text-[13px] text-on-dark">{m.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
