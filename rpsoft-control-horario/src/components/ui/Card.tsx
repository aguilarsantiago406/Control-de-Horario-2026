import { type ReactNode } from 'react'

interface CardProps {
  title?: string
  subtitle?: string
  children: ReactNode
  highlight?: boolean
  className?: string
  headerAction?: ReactNode
}

export function Card({ title, subtitle, children, highlight = false, className = '', headerAction }: CardProps) {
  return (
    <div className={[
      'bg-white rounded-xl shadow-sm border transition-shadow duration-200 hover:shadow-md',
      highlight ? 'border-rpsoft-300 ring-1 ring-rpsoft-200' : 'border-slate-200',
      className,
    ].join(' ')}>
      {(title || headerAction) && (
        <div className={['flex items-start justify-between px-6 py-4', children ? 'border-b border-slate-100' : ''].join(' ')}>
          <div>
            {title && <h3 className="text-sm font-semibold text-slate-800 tracking-tight">{title}</h3>}
            {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
          </div>
          {headerAction && <div className="ml-4 flex-shrink-0">{headerAction}</div>}
        </div>
      )}
      {children && <div className="px-6 py-4">{children}</div>}
    </div>
  )
}

interface StatCardProps {
  label: string
  value: string
  subvalue?: string
  icon?: ReactNode
  accent?: 'blue' | 'green' | 'amber' | 'red'
}

const ACCENT_CLASSES = {
  blue:  { bg: 'bg-rpsoft-50',   icon: 'bg-rpsoft-100 text-rpsoft-600',   value: 'text-rpsoft-700'  },
  green: { bg: 'bg-emerald-50',  icon: 'bg-emerald-100 text-emerald-600', value: 'text-emerald-700' },
  amber: { bg: 'bg-amber-50',    icon: 'bg-amber-100 text-amber-600',     value: 'text-amber-700'   },
  red:   { bg: 'bg-red-50',      icon: 'bg-red-100 text-red-600',         value: 'text-red-700'     },
}

export function StatCard({ label, value, subvalue, icon, accent = 'blue' }: StatCardProps) {
  const colors = ACCENT_CLASSES[accent]
  return (
    <div className={`rounded-xl border border-slate-200 p-5 ${colors.bg}`}>
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">{label}</span>
        {icon && (
          <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${colors.icon}`}>
            {icon}
          </div>
        )}
      </div>
      <div className={`text-2xl font-bold font-mono tracking-tight ${colors.value}`}>{value}</div>
      {subvalue && <div className="text-xs text-slate-500 mt-1">{subvalue}</div>}
    </div>
  )
}