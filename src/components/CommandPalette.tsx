import { useEffect, useMemo, useRef, useState } from 'react'
import { projects } from '../data/projects'
import { site } from '../data/site'
import { goToSection, openProject } from '../utils/router'

interface Cmd {
  id: string
  group: 'NAVIGATE' | 'EXPLORE' | 'FILES'
  label: string
  hint: string
  run: () => void
}

/** Keyboard-first command palette on a native <dialog> (focus containment + Esc for free). */
export function CommandPalette() {
  const dialog = useRef<HTMLDialogElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)

  const commands = useMemo<Cmd[]>(() => {
    const list: Cmd[] = [
      { id: 'home', group: 'NAVIGATE', label: 'Go to Home', hint: '/', run: () => goToSection('top') },
      { id: 'work', group: 'NAVIGATE', label: 'Go to Work', hint: '/work', run: () => goToSection('work') },
      { id: 'about', group: 'NAVIGATE', label: 'Go to About', hint: '/about', run: () => goToSection('about') },
      { id: 'contact', group: 'NAVIGATE', label: 'Go to Contact', hint: '/contact', run: () => goToSection('contact') },
      ...projects.map<Cmd>((p) => ({
        id: p.id,
        group: 'EXPLORE',
        label: `Explore ${p.title.includes('×') ? p.shortTitle : p.title}`,
        hint: `${p.chapter.number} · ${p.category}`,
        run: () => openProject(p.id),
      })),
    ]
    if (site.resume) {
      const href = site.resume
      list.push({ id: 'resume', group: 'FILES', label: 'View Resume', hint: 'PDF ↗', run: () => window.open(href, '_blank', 'noopener') })
    }
    return list
  }, [])

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    return q ? commands.filter((c) => `${c.label} ${c.hint}`.toLowerCase().includes(q)) : commands
  }, [commands, query])

  useEffect(() => {
    const open = () => {
      const d = dialog.current
      if (!d || d.open) return
      setQuery('')
      setActive(0)
      d.showModal()
      input.current?.focus()
    }
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        if (dialog.current?.open) dialog.current.close()
        else open()
      }
    }
    window.addEventListener('command:open', open)
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('command:open', open)
      window.removeEventListener('keydown', onKey)
    }
  }, [])

  const run = (c?: Cmd) => {
    if (!c) return
    dialog.current?.close()
    c.run()
  }

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActive((a) => (a + 1) % Math.max(results.length, 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActive((a) => (a - 1 + results.length) % Math.max(results.length, 1))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      run(results[active])
    }
  }

  useEffect(() => {
    document.getElementById(`cmd-${results[active]?.id}`)?.scrollIntoView({ block: 'nearest' })
  }, [active, results])

  let lastGroup = ''
  return (
    <dialog
      ref={dialog}
      aria-label="Command palette"
      onClick={(e) => e.target === dialog.current && dialog.current.close()}
      className="dark m-auto mt-[12vh] w-[min(640px,calc(100vw-2rem))] border border-line-dark bg-graphite p-0 text-on-dark shadow-2xl"
    >
      <div className="flex items-center justify-between border-b border-line-dark px-4 py-2.5">
        <span className="mono text-on-dark-muted">ranjith.sys — command</span>
        <span className="mono flex items-center gap-2 text-green-lit">
          <span className="h-1.5 w-1.5 rounded-full bg-green-lit" /> online
        </span>
      </div>
      <div className="flex items-center gap-3 border-b border-line-dark px-4">
        <span className="mono text-green-lit" aria-hidden>
          &gt;
        </span>
        <input
          ref={input}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value)
            setActive(0)
          }}
          onKeyDown={onKeyDown}
          placeholder="Type a command or project"
          role="combobox"
          aria-expanded="true"
          aria-controls="cmd-list"
          aria-activedescendant={results[active] ? `cmd-${results[active].id}` : undefined}
          className="h-14 w-full bg-transparent font-mono text-[15px] outline-none placeholder:text-on-dark-muted/60"
        />
      </div>
      <ul id="cmd-list" role="listbox" aria-label="Commands" className="max-h-[52vh] overflow-y-auto py-2" data-lenis-prevent>
        {results.length === 0 && <li className="mono px-4 py-6 text-on-dark-muted">No matching command</li>}
        {results.map((c, i) => {
          const header = c.group !== lastGroup
          lastGroup = c.group
          return (
            <li key={c.id} role="presentation">
              {header && <p className="mono px-4 pb-1 pt-3 text-[10px] text-on-dark-muted/70">{c.group}</p>}
              <div
                id={`cmd-${c.id}`}
                role="option"
                aria-selected={i === active}
                onMouseMove={() => setActive(i)}
                onClick={() => run(c)}
                className={`mx-2 flex min-h-11 cursor-pointer items-center justify-between gap-4 px-3 py-2 ${i === active ? 'bg-graphite-3' : ''}`}
              >
                <span className="flex items-center gap-3 text-[15px]">
                  <span className={`h-3 w-px ${i === active ? 'bg-green-lit' : 'bg-transparent'}`} />
                  {c.label}
                </span>
                <span className="mono truncate text-[10px] text-on-dark-muted">{c.hint}</span>
              </div>
            </li>
          )
        })}
      </ul>
      <div className="mono flex gap-4 border-t border-line-dark px-4 py-2.5 text-[10px] text-on-dark-muted">
        <span>↑↓ Navigate</span>
        <span>↵ Run</span>
        <span>Esc Close</span>
      </div>
    </dialog>
  )
}
