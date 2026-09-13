import type { CSSProperties, ReactNode } from 'react'
import { useInView } from '../hooks/useInView'

/** Adds `.is-in` once the element enters the viewport. Children use `.reveal`, `.mask`, `.draw`. */
export function Reveal({
  as = 'div',
  className = '',
  children,
  delay = 0,
  self = true,
  style,
  ...rest
}: {
  as?: 'div' | 'section' | 'ul' | 'ol' | 'li' | 'p' | 'article' | 'figure' | 'header' | 'h1' | 'h2' | 'h3'
  className?: string
  children: ReactNode
  delay?: number
  /** Apply the fade-up to this element itself (otherwise it only toggles `.is-in` for children). */
  self?: boolean
  style?: CSSProperties
  [key: string]: unknown
}) {
  const [ref, inView] = useInView<HTMLDivElement>({ once: true, rootMargin: '0px 0px -8% 0px' })
  const Tag = as as 'div'
  return (
    <Tag
      ref={ref}
      className={`${self ? 'reveal' : ''} ${inView ? 'is-in' : ''} ${className}`}
      style={{ '--d': `${delay}ms`, ...style } as CSSProperties}
      {...rest}
    >
      {children}
    </Tag>
  )
}

/** Masked line-by-line headline reveal. */
export function MaskLines({ lines, className = '', step = 90, as = 'div' }: { lines: ReactNode[]; className?: string; step?: number; as?: 'div' | 'h1' | 'h2' | 'h3' }) {
  return (
    <Reveal as={as} self={false} className={className}>
      {lines.map((l, i) => (
        <span key={i} className="mask">
          <span style={{ '--d': `${i * step}ms` } as CSSProperties}>{l}</span>
        </span>
      ))}
    </Reveal>
  )
}
