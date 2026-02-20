// src/services/jornadaService.ts

import { supabase } from './supabaseClient'
import type { Jornada, Pausa, ServiceResponse } from '@/types'
import { format } from 'date-fns'

// ─────────────────────────────────────────────────────────
// JORNADAS
// ─────────────────────────────────────────────────────────

export async function iniciarJornada(
  userId: string
): Promise<ServiceResponse<Jornada>> {
  const hoy = format(new Date(), 'yyyy-MM-dd')

  // Verificar que no haya jornada activa hoy
  const { data: existente } = await supabase
    .from('jornadas')
    .select('id')
    .eq('user_id', userId)
    .eq('fecha', hoy)
    .in('estado', ['activa', 'pausada'])
    .maybeSingle()

  if (existente) {
    return {
      data: null,
      error: 'Ya tienes una jornada activa hoy. Finalízala antes de iniciar una nueva.',
    }
  }

  const ahora = new Date().toISOString()

  const { data, error } = await supabase
    .from('jornadas')
    .insert([
      {
        user_id:     userId,
        fecha:       hoy,
        hora_inicio: ahora,
        estado:      'activa',
      },
    ])
    .select()
    .single()

  if (error) {
    return { data: null, error: `Error al iniciar jornada: ${error.message}` }
  }

  return { data: data as unknown as Jornada, error: null }
}

export async function finalizarJornada(
  jornadaId: string,
  minutosTotalesPausas: number
): Promise<ServiceResponse<Jornada>> {
  const ahora = new Date().toISOString()

  // Obtener hora_inicio para calcular duración
  const { data: jornadaActual } = await supabase
    .from('jornadas')
    .select('hora_inicio')
    .eq('id', jornadaId)
    .single()

  let duracionMinutos: number | null = null

  if (jornadaActual) {
    const inicio = new Date(
      (jornadaActual as unknown as { hora_inicio: string }).hora_inicio
    ).getTime()
    const fin = new Date(ahora).getTime()
    duracionMinutos =
      Math.floor((fin - inicio) / 60000) - minutosTotalesPausas
  }

  const { data, error } = await supabase
    .from('jornadas')
    .update([
      {
        hora_fin:         ahora,
        estado:           'finalizada',
        duracion_minutos: duracionMinutos,
        updated_at:       ahora,
      },
    ])
    .eq('id', jornadaId)
    .select()
    .single()

  if (error) {
    return { data: null, error: `Error al finalizar jornada: ${error.message}` }
  }

  return { data: data as unknown as Jornada, error: null }
}

export async function obtenerJornadaActiva(
  userId: string
): Promise<ServiceResponse<Jornada | null>> {
  const hoy = format(new Date(), 'yyyy-MM-dd')

  const { data, error } = await supabase
    .from('jornadas')
    .select('*')
    .eq('user_id', userId)
    .eq('fecha', hoy)
    .in('estado', ['activa', 'pausada'])
    .maybeSingle()

  if (error) {
    return {
      data: null,
      error: `Error al obtener jornada activa: ${error.message}`,
    }
  }

  return { data: data as unknown as Jornada | null, error: null }
}

export async function obtenerHistorialJornadas(
  userId: string,
  limite: number = 5,
  offset: number = 0
): Promise<ServiceResponse<Jornada[]>> {
  const { data, error } = await supabase
    .from('jornadas')
    .select('*')
    .eq('user_id', userId)
    .order('fecha', { ascending: false })
    .order('hora_inicio', { ascending: false })
    .range(offset, offset + limite - 1)

  if (error) {
    return { data: null, error: `Error al cargar historial: ${error.message}` }
  }

  return { data: (data as unknown as Jornada[]) ?? [], error: null }
}

// ─────────────────────────────────────────────────────────
// PAUSAS
// ─────────────────────────────────────────────────────────

export async function iniciarPausa(
  jornadaId: string,
  userId: string,
  motivo?: string
): Promise<ServiceResponse<Pausa>> {
  const ahora = new Date().toISOString()

  const { data: pausa, error: errorPausa } = await supabase
    .from('pausas')
    .insert([
      {
        jornada_id:        jornadaId,
        user_id:           userId,
        hora_inicio_pausa: ahora,
        motivo:            motivo ?? null,
      },
    ])
    .select()
    .single()

  if (errorPausa) {
    return {
      data: null,
      error: `Error al iniciar pausa: ${errorPausa.message}`,
    }
  }

  // Marcar jornada como pausada
  await supabase
    .from('jornadas')
    .update([{ estado: 'pausada', updated_at: ahora }])
    .eq('id', jornadaId)

  return { data: pausa as unknown as Pausa, error: null }
}

export async function finalizarPausa(
  pausaId: string,
  jornadaId: string,
  horaInicioPausa: string
): Promise<ServiceResponse<Pausa>> {
  const ahora = new Date().toISOString()
  const inicio = new Date(horaInicioPausa).getTime()
  const fin = new Date(ahora).getTime()
  const duracionMinutos = Math.floor((fin - inicio) / 60000)

  const { data: pausa, error } = await supabase
    .from('pausas')
    .update([
      {
        hora_fin_pausa:   ahora,
        duracion_minutos: duracionMinutos,
      },
    ])
    .eq('id', pausaId)
    .select()
    .single()

  if (error) {
    return { data: null, error: `Error al finalizar pausa: ${error.message}` }
  }

  // Marcar jornada como activa nuevamente
  await supabase
    .from('jornadas')
    .update([{ estado: 'activa', updated_at: ahora }])
    .eq('id', jornadaId)

  return { data: pausa as unknown as Pausa, error: null }
}

export async function obtenerPausasDeJornada(
  jornadaId: string
): Promise<ServiceResponse<Pausa[]>> {
  const { data, error } = await supabase
    .from('pausas')
    .select('*')
    .eq('jornada_id', jornadaId)
    .order('hora_inicio_pausa', { ascending: true })

  if (error) {
    return { data: null, error: `Error al cargar pausas: ${error.message}` }
  }

  return { data: (data as unknown as Pausa[]) ?? [], error: null }
}

export function calcularMinutosTotalesPausas(pausas: Pausa[]): number {
  return pausas
    .filter((p: Pausa) => p.duracion_minutos !== null)
    .reduce((acc: number, p: Pausa) => acc + (p.duracion_minutos ?? 0), 0)
}