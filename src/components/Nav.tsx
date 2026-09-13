import { site } from '../data/site'
import { goToSection } from '../utils/router'

export const openCommand = () => window.dispatchEvent(new Event('command:open'))

const isMac = /Mac|iPhone|iPad/.test(navigator.platform)

/** Small fixed navigation. Blend mode keeps it legible over both paper and graphite sections. */
export function Nav() {
  const link = 'mono inline-flex min-h-11 items-center px-1.5 transition-opacity hover:opacity-60 md:px-3'
  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50 text-white mix-blend-difference">
      <nav aria-label="Primary" className="wrap pointer-events-auto flex items-center justify-between py-3 md:py-4">
        <button type="button" onClick={() => goToSection('top')} className="mono inline-flex min-h-11 items-center font-medium tracking-[0.14em]">
          {site.navMark}
        </button>
        <div className="flex items-center">
          <button type="button" className={link} onClick={() => goToSection('work')}>Work</button>
          <button type="button" className={link} onClick={() => goToSection('about')}>About</button>
          <button type="button" className={link} onClick={() => goToSection('contact')}>Contact</button>
          {site.resume && (
            <a className={`${link} hidden sm:inline-flex`} href={site.resume} target="_blank" rel="noreferrer">
              Resume ↗
            </a>
          )}
          <button
            type="button"
            onClick={openCommand}
            aria-keyshortcuts={isMac ? 'Meta+K' : 'Control+K'}
            className="mono ml-1 inline-flex min-h-9 items-center gap-2 border border-white/40 px-2.5 transition-colors hover:bg-white hover:text-black md:ml-3"
          >
            <span className="sm:hidden">Cmd</span>
            <span className="hidden sm:inline">Command</span>
            <kbd className="hidden font-mono text-[10px] opacity-70 md:inline">{isMac ? '⌘K' : 'Ctrl K'}</kbd>
          </button>
        </div>
      </nav>
    </header>
  )
}
