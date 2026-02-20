import type { EstadoJornada } from '@/types'

interface BadgeProps {
  status: EstadoJornada
  size?: 'sm' | 'md'
}

const STATUS_CONFIG: Record<EstadoJornada, { label: string; classes: string; dot: string }> = {
  activa:     { label: 'Activa',     classes: 'bg-emerald-100 text-emerald-700 ring-1 ring-emerald-200', dot: 'bg-emerald-500 animate-pulse' },
  pausada:    { label: 'Pausada',    classes: 'bg-amber-100 text-amber-700 ring-1 ring-amber-200',       dot: 'bg-amber-500' },
  finalizada: { label: 'Finalizada', classes: 'bg-slate-100 text-slate-600 ring-1 ring-slate-200',       dot: 'bg-slate-400' },
}

export function Badge({ status, size = 'md' }: BadgeProps) {
  const config = STATUS_CONFIG[status]
  return (
    <span
      className={[
        'inline-flex items-center gap-1.5 font-medium rounded-full',
        size === 'sm' ? 'text-xs px-2 py-0.5' : 'text-sm px-2.5 py-1',
        config.classes,
      ].join(' ')}
      role="status"
      aria-label={`Estado: ${config.label}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${config.dot}`} aria-hidden="true" />
      {config.label}
    </span>
  )
}