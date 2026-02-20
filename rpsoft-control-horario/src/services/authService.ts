import { supabase } from './supabaseClient'
import type { ServiceResponse, AppUser, LoginFormData, SignupFormData } from '@/types'

export async function signUp(formData: SignupFormData): Promise<ServiceResponse<AppUser>> {
  const { email, password, full_name } = formData

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { full_name } },
  })

  if (error) return { data: null, error: error.message }
  if (!data.user) return { data: null, error: 'No se pudo crear el usuario.' }

  return {
    data: {
      id: data.user.id,
      email: data.user.email ?? '',
      full_name: (data.user.user_metadata?.full_name as string) ?? null,
      created_at: data.user.created_at,
    },
    error: null,
  }
}

export async function signIn(formData: LoginFormData): Promise<ServiceResponse<AppUser>> {
  const { email, password } = formData

  const { data, error } = await supabase.auth.signInWithPassword({ email, password })

  if (error) {
    const mensaje = error.message === 'Invalid login credentials'
      ? 'Email o contraseña incorrectos.'
      : error.message
    return { data: null, error: mensaje }
  }

  if (!data.user) return { data: null, error: 'Error al iniciar sesión.' }

  return {
    data: {
      id: data.user.id,
      email: data.user.email ?? '',
      full_name: (data.user.user_metadata?.full_name as string) ?? null,
      created_at: data.user.created_at,
    },
    error: null,
  }
}

export async function signOut(): Promise<ServiceResponse<null>> {
  const { error } = await supabase.auth.signOut()
  if (error) return { data: null, error: error.message }
  return { data: null, error: null }
}

export async function getCurrentUser(): Promise<AppUser | null> {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  return {
    id: user.id,
    email: user.email ?? '',
    full_name: (user.user_metadata?.full_name as string) ?? null,
    created_at: user.created_at,
  }
}