import { useEffect, useRef } from 'react'
import { isCoarse } from '../utils/env'
import { prefersReducedMotion } from '../hooks/useReducedMotion'

/**
 * Desktop-only cursor. States come from the element under the pointer:
 *   default dot · interactive (a, button, [data-cursor=interactive]) · explore ([data-cursor=explore]) · 3d ([data-cursor=3d])
 */
export function Cursor() {
  const dot = useRef<HTMLDivElement>(null)
  const ring = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (isCoarse || prefersReducedMotion()) return
    document.documentElement.classList.add('has-cursor')
    let x = innerWidth / 2, y = innerHeight / 2, rx = x, ry = y, vx = 0, raf = 0
    let state = ''

    const resolve = (t: Element | null) => {
      const next = t?.closest?.('[data-cursor]')?.getAttribute('data-cursor') ||
        (t?.closest?.('a,button,[role=option],input,label,select,textarea,summary') ? 'interactive' : '')
      if (next !== state) {
        state = next
        ring.current!.dataset.state = state
      }
    }
    const move = (e: PointerEvent) => {
      x = e.clientX
      y = e.clientY
      resolve(e.target as Element)
    }
    // content moves under a still pointer on scroll and route changes
    let pending = false
    const recheck = () => {
      if (pending) return
      pending = true
      requestAnimationFrame(() => {
        pending = false
        resolve(document.elementFromPoint(x, y))
      })
    }
    const leave = () => ring.current && (ring.current.dataset.hidden = 'true')
    const enter = () => ring.current && delete ring.current.dataset.hidden

    const loop = () => {
      const px = rx
      rx += (x - rx) * 0.2
      ry += (y - ry) * 0.2
      vx += ((rx - px) - vx) * 0.2
      dot.current!.style.transform = `translate3d(${x}px,${y}px,0)`
      const skew = state === '3d' ? Math.max(-18, Math.min(18, vx * 1.2)) : 0
      ring.current!.style.transform = `translate3d(${rx}px,${ry}px,0) skewX(${skew}deg)`
      raf = requestAnimationFrame(loop)
    }
    addEventListener('pointermove', move, { passive: true })
    addEventListener('scroll', recheck, { passive: true })
    const onHash = () => setTimeout(recheck, 50)
    addEventListener('hashchange', onHash)
    document.addEventListener('pointerleave', leave)
    document.addEventListener('pointerenter', enter)
    raf = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(raf)
      removeEventListener('pointermove', move)
      removeEventListener('scroll', recheck)
      removeEventListener('hashchange', onHash)
      document.removeEventListener('pointerleave', leave)
      document.removeEventListener('pointerenter', enter)
      document.documentElement.classList.remove('has-cursor')
    }
  }, [])

  if (isCoarse) return null
  return (
    <div aria-hidden className="pointer-events-none fixed left-0 top-0 z-[100] text-white mix-blend-difference">
      <div ref={dot} className="absolute -ml-[3px] -mt-[3px] h-1.5 w-1.5 rounded-full bg-white" />
      <div ref={ring} className="cursor-ring absolute">
        <span className="cursor-label mono">Explore →</span>
      </div>
      <style>{`
        .cursor-ring { width: 0; height: 0; }
        .cursor-ring::before { content:''; position:absolute; left:-4px; top:-4px; width:8px; height:8px; border:1px solid #fff; border-radius:999px; opacity:0; transition: all .35s var(--ease-out); }
        .cursor-ring[data-state=interactive]::before { left:-22px; top:-22px; width:44px; height:44px; opacity:.9; }
        .cursor-ring[data-state="3d"]::before { left:-16px; top:-16px; width:32px; height:32px; opacity:.6; border-style:dashed; }
        .cursor-ring[data-state=explore]::before { left:-46px; top:-46px; width:92px; height:92px; opacity:1; background:#fff; }
        .cursor-label { position:absolute; left:0; top:0; transform: translate(-50%,-50%) scale(.6); white-space:nowrap; color:#000; opacity:0; transition: all .35s var(--ease-out); font-size:10px; }
        .cursor-ring[data-state=explore] .cursor-label { opacity:1; transform: translate(-50%,-50%) scale(1); }
        .cursor-ring[data-hidden] { opacity: 0; }
      `}</style>
    </div>
  )
}
