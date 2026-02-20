// src/pages/Login.tsx
// ============================================================
// PÁGINA: Login
// ============================================================
// Pantalla de autenticación que soporta tanto Login como Signup.
// Utiliza Supabase Auth (NO localStorage, NO mocks).
//
// FLUJO:
//   1. Usuario ingresa credenciales → llamada a authService.signIn/signUp
//   2. Si éxito → Supabase persiste el token → AuthContext actualiza el usuario
//   3. El PrivateRoute detecta el usuario y redirige a /dashboard
//
// CONECTA CON:
//   - src/services/authService.ts (signIn, signUp)
//   - src/context/AuthContext.tsx (para detectar si ya hay sesión activa)
//   - react-hot-toast (para feedback visual)
// ============================================================

import { useState, type FormEvent } from 'react'
import { Navigate } from 'react-router-dom'
import toast from 'react-hot-toast'

import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { signIn, signUp } from '@/services/authService'
import { useAuth } from '@/context/AuthContext'

type AuthMode = 'login' | 'signup'

/**
 * Página de autenticación - Login y Registro de usuario.
 */
export default function LoginPage() {
  const { user, loading } = useAuth()

  const [mode, setMode] = useState<AuthMode>('login')
  const [submitting, setSubmitting] = useState(false)

  // Campos del formulario
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fullName, setFullName] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})

  // Si ya hay sesión, redirigir al dashboard
  if (!loading && user) {
    return <Navigate to="/dashboard" replace />
  }

  // ─── Validación ─────────────────────────────────────────

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {}

    if (!email.trim()) {
      newErrors.email = 'El email es obligatorio'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = 'El formato del email no es válido'
    }

    if (!password) {
      newErrors.password = 'La contraseña es obligatoria'
    } else if (password.length < 6) {
      newErrors.password = 'La contraseña debe tener al menos 6 caracteres'
    }

    if (mode === 'signup' && !fullName.trim()) {
      newErrors.fullName = 'El nombre completo es obligatorio'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  // ─── Submit ─────────────────────────────────────────────

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()

    if (!validate()) return

    setSubmitting(true)

    try {
      if (mode === 'login') {
        const { error } = await signIn({ email, password })
        if (error) {
          toast.error(error)
        } else {
          toast.success('¡Bienvenido de vuelta!')
        }
      } else {
        const { data, error } = await signUp({ email, password, full_name: fullName })
        if (error) {
          toast.error(error)
        } else if (data) {
          toast.success(
            '✅ Cuenta creada. Revisa tu email para confirmar tu cuenta antes de iniciar sesión.',
            { duration: 6000 }
          )
          setMode('login')
        }
      }
    } catch (err) {
      toast.error('Error inesperado. Por favor, intenta de nuevo.')
      console.error('[Login] Error inesperado:', err)
    } finally {
      setSubmitting(false)
    }
  }

  // ─── Render ─────────────────────────────────────────────

  return (
    <div className="min-h-screen bg-gradient-to-br from-rpsoft-950 via-rpsoft-900 to-rpsoft-800 flex items-center justify-center p-4">
      {/* Card de autenticación */}
      <div className="w-full max-w-md animate-slide-up">
        {/* Header de marca */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-white/10 backdrop-blur-sm mb-4 ring-1 ring-white/20">
            <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">RPSoft</h1>
          <p className="text-rpsoft-300 text-sm mt-1">Control Horario Corporativo</p>
        </div>

        {/* Formulario */}
        <div className="bg-white rounded-2xl shadow-2xl shadow-rpsoft-950/50 p-8">
          {/* Tabs Login / Registro */}
          <div className="flex rounded-xl bg-slate-100 p-1 mb-6" role="tablist">
            {(['login', 'signup'] as AuthMode[]).map((m) => (
              <button
                key={m}
                role="tab"
                aria-selected={mode === m}
                onClick={() => { setMode(m); setErrors({}) }}
                className={[
                  'flex-1 py-2 px-3 text-sm font-medium rounded-lg transition-all duration-200',
                  mode === m
                    ? 'bg-white text-rpsoft-700 shadow-sm'
                    : 'text-slate-500 hover:text-slate-700',
                ].join(' ')}
              >
                {m === 'login' ? 'Iniciar Sesión' : 'Registrarse'}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            {/* Campo Nombre (solo en registro) */}
            {mode === 'signup' && (
              <Input
                label="Nombre completo"
                type="text"
                name="fullName"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                error={errors.fullName}
                placeholder="Juan García López"
                autoComplete="name"
                aria-required="true"
              />
            )}

            {/* Campo Email */}
            <Input
              label="Email corporativo"
              type="email"
              name="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              error={errors.email}
              placeholder="juan.garcia@empresa.com"
              autoComplete={mode === 'login' ? 'email' : 'email'}
              aria-required="true"
              leftIcon={
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                    d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              }
            />

            {/* Campo Contraseña */}
            <Input
              label="Contraseña"
              type="password"
              name="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              error={errors.password}
              placeholder={mode === 'login' ? '••••••••' : 'Mínimo 6 caracteres'}
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              hint={mode === 'signup' ? 'Mínimo 6 caracteres' : undefined}
              aria-required="true"
              leftIcon={
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                    d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              }
            />

            <Button
              type="submit"
              loading={submitting}
              className="w-full mt-2"
              size="lg"
            >
              {mode === 'login' ? 'Entrar al sistema' : 'Crear mi cuenta'}
            </Button>
          </form>

          {/* Footer */}
          <p className="text-center text-xs text-slate-400 mt-6">
            {mode === 'login'
              ? '¿No tienes cuenta? '
              : '¿Ya tienes cuenta? '}
            <button
              onClick={() => { setMode(mode === 'login' ? 'signup' : 'login'); setErrors({}) }}
              className="text-rpsoft-600 hover:text-rpsoft-800 font-medium underline-offset-2 hover:underline"
            >
              {mode === 'login' ? 'Regístrate aquí' : 'Inicia sesión'}
            </button>
          </p>
        </div>

        <p className="text-center text-rpsoft-400 text-xs mt-6">
          © {new Date().getFullYear()} RPSoft · Control Horario MVP v1.0
        </p>
      </div>
    </div>
  )
}