// Tipo de estado de jornada
export type EstadoJornada = 'activa' | 'pausada' | 'finalizada'

// Usuario autenticado
export interface AppUser {
  id: string
  email: string
  full_name: string | null
  created_at: string
}

// Tabla jornadas (mapea snake_case de Supabase)
export interface Jornada {
  id: string
  user_id: string
  fecha: string
  hora_inicio: string
  hora_fin: string | null
  estado: EstadoJornada
  duracion_minutos: number | null
  created_at: string
  updated_at: string
}

// Tabla pausas
export interface Pausa {
  id: string
  jornada_id: string
  user_id: string
  hora_inicio_pausa: string
  hora_fin_pausa: string | null
  motivo: string | null
  duracion_minutos: number | null
  created_at: string
}

// Estado de la sesión activa en el Dashboard
export interface SesionActiva {
  jornada: Jornada | null
  pausaActual: Pausa | null
  tiempoTranscurrido: number
  tiempoPausado: number
}

// Formularios
export interface LoginFormData {
  email: string
  password: string
}

export interface SignupFormData {
  email: string
  password: string
  full_name: string
}

// Respuesta genérica de servicios
export interface ServiceResponse<T> {
  data: T | null
  error: string | null
}