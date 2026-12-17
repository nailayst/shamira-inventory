import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function ProtectedRoute({ allowedRoles }) {
  const {
    loading,
    isAuthenticated,
    role,
    authError,
    logout,
  } = useAuth()

  if (loading) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}>
        Memuat aplikasi...
      </div>
    )
  }

  if (authError) {
    return (
      <div style={{
        padding: '40px',
        textAlign: 'center',
      }}>
        <h2>Profil gagal dimuat</h2>
        <p>{authError}</p>

        <button onClick={async () => {
          try {
            await logout()
          } catch (error) {
            alert(error.message)
          }
        }}>
          Kembali ke Login
        </button>
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  if (allowedRoles && !allowedRoles.includes(role)) {
    return <Navigate to="/" replace />
  }

  return <Outlet />
}