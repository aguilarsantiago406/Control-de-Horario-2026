import { forwardRef, type InputHTMLAttributes, type ReactNode } from 'react'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  hint?: string
  leftIcon?: ReactNode
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, hint, leftIcon, className = '', id, ...props }, ref) => {
    const inputId = id ?? `input-${props.name ?? Math.random().toString(36).slice(2)}`
    const errorId = `${inputId}-error`
    const hintId = `${inputId}-hint`

    return (
      <div className="w-full">
        {label && (
          <label htmlFor={inputId} className="block text-sm font-medium text-slate-700 mb-1.5">
            {label}
          </label>
        )}

        <div className="relative">
          {leftIcon && (
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400" aria-hidden="true">
              {leftIcon}
            </div>
          )}
          <input
            ref={ref}
            id={inputId}
            className={[
              'block w-full rounded-lg border text-sm transition-colors duration-150',
              'focus:outline-none focus:ring-2 focus:ring-rpsoft-500 focus:ring-offset-1',
              leftIcon ? 'pl-10' : 'pl-3',
              'pr-3 py-2.5',
              error
                ? 'border-red-300 bg-red-50 text-slate-900 placeholder-red-300'
                : 'border-slate-300 bg-white text-slate-900 placeholder-slate-400 focus:border-rpsoft-400',
              className,
            ].join(' ')}
            aria-describedby={[error ? errorId : '', hint ? hintId : ''].filter(Boolean).join(' ') || undefined}
            aria-invalid={error ? 'true' : 'false'}
            {...props}
          />
        </div>

        {hint && !error && (
          <p id={hintId} className="mt-1 text-xs text-slate-500">{hint}</p>
        )}
        {error && (
          <p id={errorId} role="alert" className="mt-1 text-xs text-red-600 flex items-center gap-1">
            <span aria-hidden="true">⚠</span>{error}
          </p>
        )}
      </div>
    )
  }
)

Input.displayName = 'Input'