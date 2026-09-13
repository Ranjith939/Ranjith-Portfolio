import { site } from '../data/site'

export function Footer() {
  return (
    <footer className="dark border-t border-line-dark">
      <div className="wrap grid gap-10 py-12 md:grid-cols-[1.2fr_1fr_1fr] md:py-16">
        <div>
          <p className="display text-4xl">RANJITH</p>
          <p className="mt-4 text-on-dark-muted">{site.roles.join(' · ')}</p>
          <p className="mono mt-2 text-on-dark-muted">Software × AI × Hardware × Systems</p>
        </div>
        <div className="mono space-y-1 text-on-dark-muted">
          <p>{site.location}</p>
          <p>{site.coordinates}</p>
        </div>
        <ul className="mono flex flex-col gap-1 md:items-end">
          <li>
            <a className="inline-flex min-h-10 items-center hover:text-green-lit" href={`mailto:${site.email}`}>Email</a>
          </li>
          <li>
            <a className="inline-flex min-h-10 items-center hover:text-green-lit" href={site.linkedin} target="_blank" rel="noreferrer">LinkedIn ↗</a>
          </li>
          {site.resume && (
            <li>
              <a className="inline-flex min-h-10 items-center hover:text-green-lit" href={site.resume} download>Download resume</a>
            </li>
          )}
        </ul>
      </div>
      <div className="wrap mono flex justify-between border-t border-line-dark py-5 text-on-dark-muted">
        <span>© 2026 Ranjith</span>
        <span>Systems in motion</span>
      </div>
    </footer>
  )
}
