// src/App.tsx

import { createBrowserRouter, RouterProvider, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider } from '@/context/AuthContext'
import { PrivateRoute } from '@/components/PrivateRoute'
import LoginPage from '@/pages/Login'
import DashboardPage from '@/pages/Dashboard'

const router = createBrowserRouter([
  {
    path: '/',
    element: <Navigate to="/dashboard" replace />,
  },
  {
    path: '/login',
    element: <LoginPage />,
  },
  {
    path: '/dashboard',
    element: (
      <PrivateRoute>
        <DashboardPage />
      </PrivateRoute>
    ),
  },
  {
    path: '*',
    element: <Navigate to="/" replace />,
  },
])

function App() {
  return (
    <AuthProvider>
      <Toaster
        position="top-right"
        gutter={8}
        toastOptions={{
          style: {
            background: '#1e293b',
            color: '#f1f5f9',
            fontSize: '14px',
            fontFamily: 'Inter, system-ui, sans-serif',
            borderRadius: '10px',
            padding: '10px 14px',
            boxShadow: '0 10px 25px rgba(0,0,0,0.2)',
          },
          success: {
            iconTheme: { primary: '#22c55e', secondary: '#fff' },
            duration: 3000,
          },
          error: {
            iconTheme: { primary: '#ef4444', secondary: '#fff' },
            duration: 5000,
          },
        }}
      />
      <RouterProvider router={router} />
    </AuthProvider>
  )
}

export default App