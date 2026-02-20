// src/pages/Dashboard.tsx
// ============================================================
// PÁGINA: Dashboard
// ============================================================
// Panel principal de control horario. Permite al usuario:
//   - Ver el estado de su jornada actual en tiempo real
//   - Iniciar una nueva jornada
//   - Pausar y reanudar la jornada (múltiples veces)
//   - Finalizar la jornada
//   - Ver el historial de jornadas previas
//
// FLUJO DE ESTADO:
//   [Sin jornada] → [Iniciar] → [Activa] → [Pausar] → [Pausada]
//                                    ↑                      ↓
//                                    ←──── [Reanudar] ──────┘
//                                    ↓
//                               [Finalizar] → [Sin jornada]
//
// CONECTA CON:
//   - src/services/jornadaService.ts (toda la lógica de BD)
//   - src/context/AuthContext.tsx (usuario autenticado)
//   - src/components/HistoryList.tsx (historial)
//   - src/components/Navbar.tsx (navegación)
// ============================================================

import { useState, useEffect, useCallback, useRef } from 'react'
import toast from 'react-hot-toast'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'

import { useAuth } from '@/context/AuthContext'
import { Navbar } from '@/components/Navbar'
import { HistoryList } from '@/components/HistoryList'
import { Button } from '@/components/ui/Button'
import { Card, StatCard } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'
import {
  iniciarJornada,
  finalizarJornada,
  obtenerJornadaActiva,
  iniciarPausa,
  finalizarPausa,
  obtenerPausasDeJornada,
  calcularMinutosTotalesPausas,
} from '@/services/jornadaService'
import type { Jornada, Pausa } from '@/types'

// ─── Helpers ──────────────────────────────────────────────

/** Formatea segundos a formato HH:MM:SS para el cronómetro */
function formatearCronometro(segundos: number): string {
  const h = Math.floor(segundos / 3600)
  const m = Math.floor((segundos % 3600) / 60)
  const s = segundos % 60
  return [h, m, s].map(v => String(v).padStart(2, '0')).join(':')
}

/** Formatea minutos a texto legible (ej: "2h 30m") */
function formatearMinutos(minutos: number): string {
  const h = Math.floor(minutos / 60)
  const m = minutos % 60
  if (h === 0) return `${m}m`
  return `${h}h ${m}m`
}

// ─── Componente BreakModal ─────────────────────────────────

interface BreakModalProps {
  onConfirm: (motivo: string) => void
  onCancel: () => void
  loading: boolean
}

function BreakModal({ onConfirm, onCancel, loading }: BreakModalProps) {
  const [motivo, setMotivo] = useState('')
  const MOTIVOS_RAPIDOS = ['Almuerzo', 'Café', 'Descanso', 'Reunión']

  return (
    <div
      className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-end sm:items-center justify-center z-50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6 animate-slide-up">
        <h2 id="modal-title" className="text-base font-semibold text-slate-800 mb-1">
          ¿Motivo de la pausa?
        </h2>
        <p className="text-xs text-slate-400 mb-4">Opcional · Puedes dejarlo en blanco</p>

        {/* Opciones rápidas */}
        <div className="flex flex-wrap gap-2 mb-4">
          {MOTIVOS_RAPIDOS.map((m) => (
            <button
              key={m}
              onClick={() => setMotivo(m)}
              className={[
                'px-3 py-1.5 text-xs rounded-full border transition-colors',
                motivo === m
                  ? 'bg-rpsoft-600 text-white border-rpsoft-600'
                  : 'bg-white text-slate-600 border-slate-200 hover:border-rpsoft-300',
              ].join(' ')}
            >
              {m}
            </button>
          ))}
        </div>

        {/* Campo libre */}
        <input
          type="text"
          value={motivo}
          onChange={(e) => setMotivo(e.target.value)}
          placeholder="Otro motivo..."
          maxLength={100}
          className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-rpsoft-500 mb-4"
        />

        <div className="flex gap-2">
          <Button variant="secondary" className="flex-1" onClick={onCancel} disabled={loading}>
            Cancelar
          </Button>
          <Button
            variant="warning"
            className="flex-1"
            onClick={() => onConfirm(motivo)}
            loading={loading}
          >
            Pausar
          </Button>
        </div>
      </div>
    </div>
  )
}

// ─── Dashboard Principal ───────────────────────────────────

export default function DashboardPage() {
  const { user } = useAuth()

  // Estado de la jornada activa
  const [jornada, setJornada] = useState<Jornada | null>(null)
  const [pausaActual, setPausaActual] = useState<Pausa | null>(null)
  const [pausas, setPausas] = useState<Pausa[]>([])
  const [loadingJornada, setLoadingJornada] = useState(true)

  // Cronómetro
  const [segundos, setSegundos] = useState(0)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  // UI state
  const [showBreakModal, setShowBreakModal] = useState(false)
  const [actionLoading, setActionLoading] = useState(false)
  const [historialKey, setHistorialKey] = useState(0)

  // ─── Carga inicial ──────────────────────────────────────

  const cargarJornadaActiva = useCallback(async () => {
    if (!user) return
    setLoadingJornada(true)

    const { data: jornadaData, error } = await obtenerJornadaActiva(user.id)

    if (error) {
      toast.error(error)
      setLoadingJornada(false)
      return
    }

    if (jornadaData) {
      setJornada(jornadaData)

      // Calcular segundos transcurridos desde inicio
      const inicio = new Date(jornadaData.hora_inicio).getTime()
      const ahora = Date.now()
      setSegundos(Math.floor((ahora - inicio) / 1000))

      // Cargar pausas existentes
      const { data: pausasData } = await obtenerPausasDeJornada(jornadaData.id)
      const pausasList = pausasData ?? []
      setPausas(pausasList)

      // Detectar si hay una pausa activa (sin hora_fin)
      const pausaActiva = pausasList.find(p => !p.hora_fin_pausa) ?? null
      setPausaActual(pausaActiva)
    }

    setLoadingJornada(false)
  }, [user])

  useEffect(() => {
    cargarJornadaActiva()
  }, [cargarJornadaActiva])

  // ─── Cronómetro ─────────────────────────────────────────

  useEffect(() => {
    // Iniciar cronómetro solo si hay jornada activa (no pausada)
    if (jornada?.estado === 'activa') {
      intervalRef.current = setInterval(() => {
        setSegundos(prev => prev + 1)
      }, 1000)
    } else {
      // Detener cronómetro si está pausada o no hay jornada
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
        intervalRef.current = null
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }, [jornada?.estado])

  // ─── Acciones ───────────────────────────────────────────

  const handleIniciarJornada = async () => {
    if (!user) return
    setActionLoading(true)

    const { data, error } = await iniciarJornada(user.id)

    if (error) {
      toast.error(error)
    } else if (data) {
      setJornada(data)
      setSegundos(0)
      setPausas([])
      setPausaActual(null)
      toast.success('✅ Jornada iniciada')
    }

    setActionLoading(false)
  }

  const handleIniciarPausa = async (motivo: string) => {
    if (!user || !jornada) return
    setActionLoading(true)
    setShowBreakModal(false)

    const { data, error } = await iniciarPausa(jornada.id, user.id, motivo || undefined)

    if (error) {
      toast.error(error)
    } else if (data) {
      setPausaActual(data)
      setPausas(prev => [...prev, data])
      setJornada(prev => prev ? { ...prev, estado: 'pausada' } : null)
      toast.success(`⏸ Pausa iniciada${motivo ? ` · ${motivo}` : ''}`)
    }

    setActionLoading(false)
  }

  const handleReanudarJornada = async () => {
    if (!pausaActual || !jornada) return
    setActionLoading(true)

    const { data, error } = await finalizarPausa(
      pausaActual.id,
      jornada.id,
      pausaActual.hora_inicio_pausa
    )

    if (error) {
      toast.error(error)
    } else if (data) {
      setPausas(prev => prev.map(p => p.id === data.id ? data : p))
      setPausaActual(null)
      setJornada(prev => prev ? { ...prev, estado: 'activa' } : null)
      toast.success('▶ Jornada reanudada')
    }

    setActionLoading(false)
  }

  const handleFinalizarJornada = async () => {
    if (!jornada) return

    // Confirmar antes de finalizar
    const confirmado = window.confirm(
      '¿Estás seguro de que quieres finalizar la jornada? Esta acción no se puede deshacer.'
    )
    if (!confirmado) return

    setActionLoading(true)

    // Si hay pausa activa, finalizarla primero
    if (pausaActual) {
      await finalizarPausa(pausaActual.id, jornada.id, pausaActual.hora_inicio_pausa)
    }

    const minutosPausas = calcularMinutosTotalesPausas(pausas)
    const { error } = await finalizarJornada(jornada.id, minutosPausas)

    if (error) {
      toast.error(error)
    } else {
      setJornada(null)
      setPausaActual(null)
      setPausas([])
      setSegundos(0)
      setHistorialKey(prev => prev + 1) // Refresca el historial
      toast.success('🏁 Jornada finalizada correctamente')
    }

    setActionLoading(false)
  }

  // ─── Cálculos derivados ─────────────────────────────────

  const minutosTotalesPausas = calcularMinutosTotalesPausas(pausas)
  const horaInicio = jornada
    ? format(new Date(jornada.hora_inicio), 'HH:mm')
    : '—'
  const fechaHoy = format(new Date(), "EEEE, d 'de' MMMM", { locale: es })
  const fechaHoyCapitalizada = fechaHoy.charAt(0).toUpperCase() + fechaHoy.slice(1)

  // ─── Render ─────────────────────────────────────────────

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* ── Encabezado de página ── */}
        <div className="mb-8">
          <p className="text-sm text-slate-500 mb-1">{fechaHoyCapitalizada}</p>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Hola, {user?.full_name?.split(' ')[0] ?? 'Usuario'} 👋
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            {jornada ? 'Tu jornada está en curso' : 'No tienes ninguna jornada activa'}
          </p>
        </div>

        {/* ── Carga inicial ── */}
        {loadingJornada ? (
          <LoadingSpinner text="Cargando estado de tu jornada..." />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

            {/* ── Columna izquierda: Control de jornada (2/3) ── */}
            <div className="lg:col-span-2 space-y-5">

              {/* Panel de estado principal */}
              <Card
                title="Estado de la Jornada"
                highlight={!!jornada}
                headerAction={jornada ? <Badge status={jornada.estado} /> : undefined}
              >
                <div className="text-center py-4">
                  {/* Cronómetro principal */}
                  <div
                    className={[
                      'text-5xl sm:text-6xl font-mono font-bold tracking-tighter mb-2',
                      'transition-colors duration-300',
                      jornada?.estado === 'activa' ? 'text-rpsoft-700' :
                      jornada?.estado === 'pausada' ? 'text-amber-600' :
                      'text-slate-300',
                    ].join(' ')}
                    aria-label={`Tiempo transcurrido: ${formatearCronometro(segundos)}`}
                    role="timer"
                    aria-live="polite"
                  >
                    {jornada ? formatearCronometro(segundos) : '--:--:--'}
                  </div>

                  {jornada && (
                    <p className="text-sm text-slate-400 mb-6">
                      Inicio: <strong className="text-slate-600">{horaInicio}</strong>
                      {minutosTotalesPausas > 0 && (
                        <> · Pausas: <strong className="text-amber-600">{formatearMinutos(minutosTotalesPausas)}</strong></>
                      )}
                    </p>
                  )}

                  {/* Mensaje de pausa activa */}
                  {jornada?.estado === 'pausada' && pausaActual && (
                    <div className="inline-flex items-center gap-2 bg-amber-50 border border-amber-200 rounded-lg px-4 py-2 mb-6 text-sm text-amber-700">
                      <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" aria-hidden="true" />
                      En pausa
                      {pausaActual.motivo ? ` · ${pausaActual.motivo}` : ''}
                    </div>
                  )}

                  {/* Botones de acción */}
                  <div className="flex flex-wrap gap-3 justify-center">
                    {!jornada && (
                      <Button
                        size="lg"
                        onClick={handleIniciarJornada}
                        loading={actionLoading}
                        icon={
                          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                        }
                      >
                        Iniciar Jornada
                      </Button>
                    )}

                    {jornada?.estado === 'activa' && (
                      <>
                        <Button
                          variant="warning"
                          size="lg"
                          onClick={() => setShowBreakModal(true)}
                          disabled={actionLoading}
                          icon={
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 9v6m4-6v6m7-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                          }
                        >
                          Pausar
                        </Button>
                        <Button
                          variant="danger"
                          size="lg"
                          onClick={handleFinalizarJornada}
                          loading={actionLoading}
                          icon={
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 10h6v4H9z" />
                            </svg>
                          }
                        >
                          Finalizar Jornada
                        </Button>
                      </>
                    )}

                    {jornada?.estado === 'pausada' && (
                      <>
                        <Button
                          variant="primary"
                          size="lg"
                          onClick={handleReanudarJornada}
                          loading={actionLoading}
                          icon={
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                          }
                        >
                          Reanudar
                        </Button>
                        <Button
                          variant="danger"
                          size="lg"
                          onClick={handleFinalizarJornada}
                          loading={actionLoading}
                        >
                          Finalizar
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              </Card>

              {/* Historial */}
              <Card
                title="Historial de Jornadas"
                subtitle="Tus últimos registros de trabajo"
              >
                {user && (
                  <HistoryList userId={user.id} refreshKey={historialKey} />
                )}
              </Card>
            </div>

            {/* ── Columna derecha: Estadísticas (1/3) ── */}
            <div className="space-y-4">
              <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wider px-1">
                Resumen del día
              </h2>

              <StatCard
                label="Tiempo activo"
                value={jornada ? formatearCronometro(Math.max(0, segundos - minutosTotalesPausas * 60)) : '--:--:--'}
                subvalue="Tiempo efectivo trabajado"
                accent="blue"
                icon={
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                }
              />

              <StatCard
                label="Tiempo en pausas"
                value={minutosTotalesPausas > 0 ? formatearMinutos(minutosTotalesPausas) : '0m'}
                subvalue={`${pausas.filter(p => p.hora_fin_pausa).length} pausa(s) completada(s)`}
                accent="amber"
                icon={
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 9v6m4-6v6m7-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                }
              />

              <StatCard
                label="Hora de inicio"
                value={horaInicio}
                subvalue={jornada ? 'Jornada en curso' : 'Sin jornada activa'}
                accent={jornada ? 'green' : 'blue'}
                icon={
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                }
              />

              {/* Información del sistema */}
              <div className="bg-rpsoft-50 border border-rpsoft-100 rounded-xl p-4">
                <p className="text-xs font-medium text-rpsoft-700 mb-2">RPSoft Control Horario</p>
                <p className="text-xs text-rpsoft-500 leading-relaxed">
                  Todos los registros se guardan automáticamente en tiempo real en Supabase.
                </p>
              </div>
            </div>

          </div>
        )}
      </main>

      {/* Modal de pausa */}
      {showBreakModal && (
        <BreakModal
          onConfirm={handleIniciarPausa}
          onCancel={() => setShowBreakModal(false)}
          loading={actionLoading}
        />
      )}
    </div>
  )
}