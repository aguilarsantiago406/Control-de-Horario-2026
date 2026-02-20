export interface Database {
  public: {
    Tables: {
      jornadas: {
        Row: {
          id: string
          user_id: string
          fecha: string
          hora_inicio: string
          hora_fin: string | null
          estado: 'activa' | 'pausada' | 'finalizada'
          duracion_minutos: number | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          fecha: string
          hora_inicio: string
          hora_fin?: string | null
          estado?: 'activa' | 'pausada' | 'finalizada'
          duracion_minutos?: number | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          fecha?: string
          hora_inicio?: string
          hora_fin?: string | null
          estado?: 'activa' | 'pausada' | 'finalizada'
          duracion_minutos?: number | null
          created_at?: string
          updated_at?: string
        }
      }
      pausas: {
        Row: {
          id: string
          jornada_id: string
          user_id: string
          hora_inicio_pausa: string
          hora_fin_pausa: string | null
          motivo: string | null
          duracion_minutos: number | null
          created_at: string
        }
        Insert: {
          id?: string
          jornada_id: string
          user_id: string
          hora_inicio_pausa: string
          hora_fin_pausa?: string | null
          motivo?: string | null
          duracion_minutos?: number | null
          created_at?: string
        }
        Update: {
          id?: string
          jornada_id?: string
          user_id?: string
          hora_inicio_pausa?: string
          hora_fin_pausa?: string | null
          motivo?: string | null
          duracion_minutos?: number | null
          created_at?: string
        }
      }
    }
    Views: Record<string, never>
    Functions: Record<string, never>
    Enums: {
      estado_jornada: 'activa' | 'pausada' | 'finalizada'
    }
  }
}