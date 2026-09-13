import { useSyncExternalStore } from 'react'

const mq = matchMedia('(prefers-reduced-motion: reduce)')

export const useReducedMotion = () =>
  useSyncExternalStore(
    (l) => (mq.addEventListener('change', l), () => mq.removeEventListener('change', l)),
    () => mq.matches,
  )

export const prefersReducedMotion = () => mq.matches
