import { ArrowUpRight, Check, Copy } from 'lucide-react'
import { useState } from 'react'
import { MaskLines, Reveal } from '../components/Reveal'
import { site } from '../data/site'

export function Contact() {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(site.email)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      /* clipboard unavailable: the mailto link still works */
    }
  }

  return (
    <section id="contact" aria-labelledby="contact-title" className="dark relative overflow-hidden py-24 md:py-36">
      <div className="wrap">
        <Reveal className="flex items-center gap-4">
          <span className="mono">11 — Contact</span>
          <span className="rule flex-1" />
          <span className="mono flex items-center gap-2 text-green-lit">
            <span className="h-1.5 w-1.5 rounded-full bg-green-lit blink" /> Open channel
          </span>
        </Reveal>

        <MaskLines
          as="h2"
          className="display mt-14 text-[clamp(3rem,10.5vw,12rem)] md:mt-20"
          lines={[<span id="contact-title">What should</span>, 'we build next?']}
        />

        <div className="mt-14 grid gap-12 md:mt-20 md:grid-cols-[1fr_1.2fr] md:items-end">
          <Reveal as="ul" className="mono space-y-1 text-[13px] text-on-dark-muted">
            {['Software.', 'Intelligence.', 'Hardware.', 'Systems.'].map((w, i) => (
              <li key={w} className="reveal is-in" style={{ '--d': `${i * 90}ms` } as React.CSSProperties}>{w}</li>
            ))}
          </Reveal>

          <Reveal delay={120} className="md:justify-self-end">
            <div className="flex flex-wrap items-center gap-2">
              <a href={`mailto:${site.email}`} className="btn btn-solid">
                Email me <ArrowUpRight size={14} aria-hidden />
              </a>
              <a href={site.linkedin} target="_blank" rel="noreferrer" className="btn on-dark">
                LinkedIn <ArrowUpRight size={14} aria-hidden />
              </a>
            </div>
            <div className="mt-6 flex items-center gap-3">
              <a href={`mailto:${site.email}`} className="text-[clamp(1.1rem,2vw,1.6rem)] tracking-tight underline decoration-line-dark underline-offset-8 hover:decoration-green-lit">
                {site.email}
              </a>
              <button type="button" onClick={copy} aria-label="Copy email address" className="grid h-10 w-10 place-items-center border border-line-dark hover:border-green-lit">
                {copied ? <Check size={15} className="text-green-lit" aria-hidden /> : <Copy size={15} aria-hidden />}
              </button>
              <span className="sr-only" aria-live="polite">{copied ? 'Email copied' : ''}</span>
            </div>
            <p className="mono mt-4 text-on-dark-muted">{site.location}</p>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
