import { useState, useEffect, useCallback } from 'react'
import { format, parseISO } from 'date-fns'
import { es } from 'date-fns/locale'
import toast from 'react-hot-toast'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'
import { obtenerHistorialJornadas, obtenerPausasDeJornada } from '@/services/jornadaService'
import type { Jornada, Pausa } from '@/types'

// ─── Helpers ──────────────────────────────────────────────

function formatearFecha(iso: string) {
  try { return format(parseISO(iso), "EEEE d 'de' MMMM yyyy", { locale: es }) }
  catch { return iso }
}

function formatearHora(iso: string) {
  try { return format(parseISO(iso), 'HH:mm') }
  catch { return '--:--' }
}

function formatearDuracion(min: number | null) {
  if (min === null) return '—'
  const h = Math.floor(min / 60)
  const m = min % 60
  return h === 0 ? `${m}m` : `${h}h ${m}m`
}

// ─── Fila expandible ──────────────────────────────────────

function JornadaRow({ jornada }: { jornada: Jornada }) {
  const [expanded, setExpanded] = useState(false)
  const [pausas, setPausas] = useState<Pausa[]>([])
  const [loadingPausas, setLoadingPausas] = useState(false)

  const cargarPausas = useCallback(async () => {
    if (pausas.length > 0) { setExpanded(p => !p); return }
    setLoadingPausas(true)
    const { data, error } = await obtenerPausasDeJornada(jornada.id)
    setLoadingPausas(false)
    if (error) { toast.error('Error al cargar pausas'); return }
    setPausas(data ?? [])
    setExpanded(true)
  }, [jornada.id, pausas.length])

  return (
    <div className="border border-slate-200 rounded-xl overflow-hidden bg-white">
      <div className="flex items-center justify-between px-4 py-3 gap-3">
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-slate-800 capitalize truncate">
            {formatearFecha(jornada.hora_inicio)}
          </p>
          <div className="flex items-center gap-2 mt-0.5 text-xs text-slate-500">
            <span>
              {formatearHora(jornada.hora_inicio)}
              {jornada.hora_fin && ` → ${formatearHora(jornada.hora_fin)}`}
            </span>
            {jornada.duracion_minutos !== null && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-medium text-slate-600">
                  {formatearDuracion(jornada.duracion_minutos)} efectivos
                </span>
              </>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <Badge status={jornada.estado} size="sm" />
          <button
            onClick={cargarPausas}
            disabled={loadingPausas}
            className="text-xs text-rpsoft-600 hover:text-rpsoft-800 hover:bg-rpsoft-50 px-2 py-1 rounded-md transition-colors"
            aria-expanded={expanded}
          >
            {loadingPausas ? '...' : expanded ? '▲ Ocultar' : '▼ Pausas'}
          </button>
        </div>
      </div>

      {expanded && (
        <div className="border-t border-slate-100 bg-slate-50 px-4 py-3 animate-fade-in">
          {pausas.length === 0 ? (
            <p className="text-xs text-slate-400 italic">Sin pausas en esta jornada</p>
          ) : (
            <div className="space-y-1.5">
              <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-2">
                Pausas ({pausas.length})
              </p>
              {pausas.map(p => (
                <div key={p.id} className="flex items-center gap-3 text-xs text-slate-600">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400 flex-shrink-0" aria-hidden="true" />
                  <span>
                    {formatearHora(p.hora_inicio_pausa)}
                    {p.hora_fin_pausa && ` → ${formatearHora(p.hora_fin_pausa)}`}
                  </span>
                  {p.duracion_minutos !== null && (
                    <span className="text-slate-400">({formatearDuracion(p.duracion_minutos)})</span>
                  )}
                  {p.motivo && <span className="text-slate-500 italic">· {p.motivo}</span>}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

// ─── Componente principal ──────────────────────────────────

interface HistoryListProps {
  userId: string
  refreshKey?: number
}

const LIMITE = 5

export function HistoryList({ userId, refreshKey = 0 }: HistoryListProps) {
  const [jornadas, setJornadas] = useState<Jornada[]>([])
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [hasMore, setHasMore] = useState(true)
  const [offset, setOffset] = useState(0)

  const cargar = useCallback(async (reset: boolean) => {
    const newOffset = reset ? 0 : offset
    reset ? setLoading(true) : setLoadingMore(true)
    setError(null)

    const { data, error: err } = await obtenerHistorialJornadas(userId, LIMITE, newOffset)

    reset ? setLoading(false) : setLoadingMore(false)

    if (err) { setError(err); toast.error(err); return }

    const lista = data ?? []
    reset ? setJornadas(lista) : setJornadas(prev => [...prev, ...lista])
    setHasMore(lista.length === LIMITE)
    setOffset(newOffset + lista.length)
  }, [userId, offset])

  useEffect(() => { cargar(true) }, [userId, refreshKey]) // eslint-disable-line react-hooks/exhaustive-deps

  if (loading) return <LoadingSpinner text="Cargando historial..." />

  if (error && jornadas.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-sm text-red-500">{error}</p>
        <Button variant="ghost" size="sm" onClick={() => cargar(true)} className="mt-3">Reintentar</Button>
      </div>
    )
  }

  if (jornadas.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-3">
          <svg className="w-6 h-6 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
          </svg>
        </div>
        <p className="text-sm font-medium text-slate-600">Sin historial aún</p>
        <p className="text-xs text-slate-400 mt-1">Inicia tu primera jornada para verla aquí</p>
      </div>
    )
  }

  return (
    <div className="space-y-2">
      {jornadas.map(j => <JornadaRow key={j.id} jornada={j} />)}
      {hasMore && (
        <div className="pt-2 text-center">
          <Button variant="ghost" size="sm" onClick={() => cargar(false)} loading={loadingMore}>
            Cargar más registros
          </Button>
        </div>
      )}
    </div>
  )
}