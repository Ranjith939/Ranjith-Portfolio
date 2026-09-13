import { Play } from 'lucide-react'
import { useState } from 'react'
import type { Asset } from '../data/projects'

export function Shot({ asset, className = '', imgClass = '' }: { asset: Asset; className?: string; imgClass?: string }) {
  return (
    <figure className={className}>
      <div className="overflow-hidden bg-graphite-2">
        <img src={asset.src} alt={asset.alt} loading="lazy" decoding="async" className={`block h-auto w-full ${imgClass}`} />
      </div>
      {asset.caption && <figcaption className="mt-2 font-mono text-[11px] leading-relaxed opacity-55">{asset.caption}</figcaption>}
    </figure>
  )
}

/** Click-to-load video: nothing downloads or autoplays until asked. */
export function Video({ asset, className = '' }: { asset: Asset; className?: string }) {
  const [on, setOn] = useState(false)
  return (
    <figure className={className}>
      <div className="relative aspect-video overflow-hidden bg-graphite-2">
        {on ? (
          <video src={asset.src} poster={asset.poster} controls autoPlay muted playsInline className="h-full w-full object-cover" />
        ) : (
          <button type="button" onClick={() => setOn(true)} className="group absolute inset-0 grid place-items-center">
            {asset.poster && (
              <img src={asset.poster} alt="" loading="lazy" className="depth-img absolute inset-0 h-full w-full object-cover opacity-75" />
            )}
            <span className="relative flex items-center gap-3 bg-graphite/85 px-4 py-3 text-on-dark">
              <Play size={15} aria-hidden /> <span className="mono">Play · {asset.alt}</span>
            </span>
          </button>
        )}
      </div>
      {asset.caption && <figcaption className="mt-2 font-mono text-[11px] leading-relaxed opacity-55">{asset.caption}</figcaption>}
    </figure>
  )
}
