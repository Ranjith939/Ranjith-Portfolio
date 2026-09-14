import { site } from '../data/site'
import { goToSection } from '../utils/router'

export const openCommand = () => window.dispatchEvent(new Event('command:open'))

const isMac = /Mac|iPhone|iPad/.test(navigator.platform)

/** Small fixed navigation. Blend mode keeps it legible over both paper and graphite sections. */
export function Nav() {
  const link = 'mono min-h-11 items-center whitespace-nowrap px-1.5 transition-opacity hover:opacity-60 max-[359px]:px-1 max-[359px]:text-[10px] max-[359px]:tracking-normal md:px-3'
  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50 text-white mix-blend-difference">
      <nav aria-label="Primary" className="wrap pointer-events-auto flex items-center justify-between py-3 md:py-4">
        <button type="button" onClick={() => goToSection('top')} className="mono inline-flex min-h-11 items-center whitespace-nowrap font-medium tracking-[0.14em] max-[359px]:text-[10px] max-[359px]:tracking-[0.04em]">
          {site.navMark}
        </button>
        <div className="flex items-center">
          <button type="button" className={`${link} inline-flex`} onClick={() => goToSection('work')}>Work</button>
          <button type="button" className={`${link} inline-flex`} onClick={() => goToSection('about')}>About</button>
          <button type="button" className={`${link} inline-flex`} onClick={() => goToSection('contact')}>Contact</button>
          {site.resume && (
            <a className={`${link} hidden sm:inline-flex`} href={site.resume} target="_blank" rel="noreferrer">
              Resume ↗
            </a>
          )}
          <button
            type="button"
            onClick={openCommand}
            aria-keyshortcuts={isMac ? 'Meta+K' : 'Control+K'}
            className="mono ml-1 inline-flex min-h-9 shrink-0 items-center gap-2 whitespace-nowrap border border-white/40 px-2.5 transition-colors hover:bg-white hover:text-black max-[359px]:px-1.5 md:ml-3"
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
