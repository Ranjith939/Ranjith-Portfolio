/** Clearly labelled missing-content marker. Visible in development only; production builds hide it. */
export function Placeholder({ label, className = '' }: { label: string; className?: string }) {
  if (!import.meta.env.DEV) return null
  return (
    <span className={`chip border-dashed !border-amber text-amber ${className}`} title="Placeholder — visible in development only">
      [{label}]
    </span>
  )
}
