import { useEffect, useRef, useState, type RefObject } from 'react'
import { ScrollTrigger } from '../utils/scroll'

/**
 * Progress (0..1) of scrolling through a tall `.story` container.
 * `progress` is a ref for per-frame reads (no re-render); `stage` is the nearest keyframe (progress × (stages − 1)),
 * re-rendering only when it changes.
 */
export function useScrollProgress(target: RefObject<HTMLElement | null>, stages: number) {
  const progress = useRef(0)
  const [stage, setStage] = useState(0)
  useEffect(() => {
    if (!target.current) return
    const st = ScrollTrigger.create({
      trigger: target.current,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => {
        progress.current = self.progress
        setStage(Math.round(self.progress * (stages - 1)))
      },
    })
    return () => st.kill()
  }, [target, stages])
  return { progress, stage }
}
