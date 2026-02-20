import { useState } from 'react'
import { useAuth } from '@/context/AuthContext'
import toast from 'react-hot-toast'

export function Navbar() {
  const { user, signOutUser } = useAuth()
  const [signingOut, setSigningOut] = useState(false)

  const handleSignOut = async () => {
    setSigningOut(true)
    try {
      await signOutUser()
      toast.success('Sesión cerrada correctamente')
    } catch {
      toast.error('Error al cerrar sesión')
      setSigningOut(false)
    }
  }

  const getInitials = (name: string | null, email: string) => {
    if (name) return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    return email[0].toUpperCase()
  }

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">

          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-rpsoft-600 flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <span className="text-sm font-bold text-rpsoft-900 tracking-tight">RPSoft</span>
              <span className="hidden sm:inline text-sm text-slate-400 ml-1.5">Control Horario</span>
            </div>
          </div>

          {/* Usuario + Logout */}
          <div className="flex items-center gap-3">
            {user && (
              <div className="hidden sm:flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-rpsoft-100 flex items-center justify-center text-rpsoft-700 text-xs font-semibold" aria-hidden="true">
                  {getInitials(user.full_name, user.email)}
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-slate-800 leading-tight">{user.full_name ?? 'Usuario'}</p>
                  <p className="text-xs text-slate-400 leading-tight">{user.email}</p>
                </div>
              </div>
            )}

            <button
              onClick={handleSignOut}
              disabled={signingOut}
              className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-slate-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors border border-transparent hover:border-red-100 focus:outline-none focus:ring-2 focus:ring-red-400"
              aria-label="Cerrar sesión"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
              <span className="hidden sm:inline">{signingOut ? 'Saliendo...' : 'Salir'}</span>
            </button>
          </div>

        </div>
      </div>
    </header>
  )
}