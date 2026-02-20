interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg'
  text?: string
  fullPage?: boolean
}

const SIZE_CLASSES = {
  sm: 'w-4 h-4 border-2',
  md: 'w-8 h-8 border-2',
  lg: 'w-12 h-12 border-[3px]',
}

export function LoadingSpinner({ size = 'md', text, fullPage = false }: LoadingSpinnerProps) {
  return (
    <div
      role="status"
      className={
        fullPage
          ? 'flex flex-col items-center justify-center min-h-screen gap-3'
          : 'flex flex-col items-center justify-center gap-3 py-8'
      }
    >
      <div
        className={`${SIZE_CLASSES[size]} rounded-full border-rpsoft-200 border-t-rpsoft-600 animate-spin`}
        aria-hidden="true"
      />
      {text && <p className="text-sm text-slate-500">{text}</p>}
      <span className="sr-only">{text ?? 'Cargando...'}</span>
    </div>
  )
}