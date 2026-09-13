import { useEffect, useRef, useState } from 'react'

/**
 * Stage cycling for preview scenes: advances while `active` (in view), stops for good once the visitor picks a stage.
 * `progress` mirrors the stage as 0..1 for scenes that read a ref per frame.
 */
export function useAutoStages(count: number, active: boolean, ms = 2800) {
  const [stage, setStageState] = useState(0)
  const [manual, setManual] = useState(false)
  const progress = useRef(0)

  useEffect(() => {
    progress.current = stage / (count - 1)
  }, [stage, count])

  useEffect(() => {
    if (!active || manual || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const t = setInterval(() => setStageState((s) => (s + 1) % count), ms)
    return () => clearInterval(t)
  }, [active, manual, count, ms])

  const setStage = (s: number) => {
    setManual(true)
    setStageState(s)
  }
  return { stage, setStage, progress }
}
