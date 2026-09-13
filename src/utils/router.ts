import { useSyncExternalStore } from 'react'
import { isProjectId, type ProjectId } from '../data/projects'

// Hash routing: `#/work/<id>` opens a case study; anything else is home.
// Hash (not path) routing keeps static hosting free of 404 rewrites.
export type Route = { name: 'home' } | { name: 'project'; id: ProjectId }

const parse = (): Route => {
  const m = location.hash.match(/^#\/work\/([\w-]+)/)
  return m && isProjectId(m[1]) ? { name: 'project', id: m[1] } : { name: 'home' }
}

let route = parse()
let pendingSection: string | null = null
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())

window.addEventListener('hashchange', () => {
  const prev = route
  route = parse()
  // returning home from a case study (e.g. browser back) lands on that project's chapter
  if (route.name === 'home' && prev.name === 'project' && !pendingSection) pendingSection = `chapter-${prev.id}`
  emit()
})

export const useRoute = () =>
  useSyncExternalStore(
    (l) => (listeners.add(l), () => listeners.delete(l)),
    () => route,
  )

/** Section to scroll to once home has rendered. Read-once. */
export const takePendingSection = () => {
  const s = pendingSection
  pendingSection = null
  return s
}

// ── Cinematic transition store ──
export interface Transition {
  id: ProjectId
  x: number
  y: number
}
let transition: Transition | null = null
const tListeners = new Set<() => void>()

export const useTransition = () =>
  useSyncExternalStore(
    (l) => (tListeners.add(l), () => tListeners.delete(l)),
    () => transition,
  )

export const endTransition = () => {
  transition = null
  tListeners.forEach((l) => l())
}

/** Open a case study through the transition overlay, expanding from `origin` (the clicked element). */
export function openProject(id: ProjectId, origin?: Element | null) {
  const r = origin?.getBoundingClientRect()
  transition = {
    id,
    x: r ? r.left + r.width / 2 : innerWidth / 2,
    y: r ? r.top + r.height / 2 : innerHeight / 2,
  }
  tListeners.forEach((l) => l())
}

export const commitProjectRoute = (id: ProjectId) => {
  location.hash = `#/work/${id}`
}

/** Go to a home section from anywhere. */
export function goToSection(section: string) {
  if (route.name === 'home') {
    scrollToId(section)
  } else {
    pendingSection = section
    location.hash = '#/'
  }
}

let scroller: ((target: HTMLElement | number, immediate?: boolean) => void) | null = null
export const registerScroller = (fn: typeof scroller) => {
  scroller = fn
}
export function scrollToId(id: string, immediate = false) {
  const el = id === 'top' ? 0 : document.getElementById(id)
  if (el === null) return
  if (scroller) scroller(el, immediate)
  else if (el === 0) window.scrollTo(0, 0)
  else el.scrollIntoView({ behavior: immediate ? 'auto' : 'smooth' })
  if (typeof el !== 'number') {
    el.setAttribute('tabindex', '-1')
    el.focus({ preventScroll: true })
  }
}
