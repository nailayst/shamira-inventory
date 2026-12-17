import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import { Package, Eye, EyeOff, LogIn } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import '../styles/login.css'

export default function Login() {
  const {
    login,
    logout,
    loading,
    isAuthenticated,
    authError,
    session,
  } = useAuth()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [message, setMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()

    setMessage('')
    setIsSubmitting(true)

    try {
      await login(email.trim(), password)
    } catch (error) {
      if (error.message === 'Invalid login credentials') {
        setMessage('Email atau password salah.')
      } else if (error.message === 'Email not confirmed') {
        setMessage('Email belum dikonfirmasi.')
      } else {
        setMessage('Gagal masuk. Silakan coba kembali.')
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleResetSession() {
    try {
      await logout()
      setMessage('')
    } catch {
      setMessage('Gagal mengakhiri session. Coba kembali.')
    }
  }

  if (isAuthenticated && !loading) {
    return <Navigate to="/" replace />
  }

  const busy = isSubmitting || loading

  return (
    <div className="login-layout">

      {/* BRANDING */}

      <section className="login-brand-panel">
        <div className="login-brand">
          <div className="login-logo">
            <Package size={28} />
          </div>

          <div>
            <h2>SHAMIRA</h2>
            <p>DAILY WEAR</p>
          </div>
        </div>

        <div className="login-intro">
          <h1>
            Subsistem Manajemen Inventaris
          </h1>

          <p>
            Kelola persediaan dan aktivitas inventaris
            dalam satu sistem yang terintegrasi.
          </p>
        </div>

        <div className="login-brand-footer">
          Shamira Daily Wear · Inventory System
        </div>
      </section>

      {/* LOGIN FORM */}

      <section className="login-form-panel">
        <div className="login-card">

          <div className="login-heading">
            <h1>Selamat Datang</h1>
            <p>
              Silakan masuk menggunakan akun Anda.
            </p>
          </div>

          <form onSubmit={handleSubmit}>

            <div className="login-form-group">
              <label htmlFor="email">Email</label>

              <input
                id="email"
                type="email"
                placeholder="Masukkan email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value)
                  setMessage('')
                }}
                autoComplete="username"
                disabled={busy}
                required
              />
            </div>

            <div className="login-form-group">
              <label htmlFor="password">Password</label>

              <div className="password-wrapper">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Masukkan password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value)
                    setMessage('')
                  }}
                  autoComplete="current-password"
                  disabled={busy}
                  required
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() =>
                    setShowPassword(!showPassword)
                  }
                  aria-label={
                    showPassword
                      ? 'Sembunyikan password'
                      : 'Tampilkan password'
                  }
                >
                  {showPassword
                    ? <EyeOff size={19} />
                    : <Eye size={19} />
                  }
                </button>
              </div>
            </div>

            {(message || authError) && (
              <div className="login-message" role="alert">
                {message || authError}
              </div>
            )}

            {authError && session ? (
              <button
                type="button"
                className="btn btn-primary login-submit"
                onClick={handleResetSession}
              >
                Coba Login Kembali
              </button>
            ) : (
              <button
                type="submit"
                className="btn btn-primary login-submit"
                disabled={busy}
              >
                <LogIn size={18} />

                {busy
                  ? 'Memproses...'
                  : 'Masuk'
                }
              </button>
            )}

          </form>

          <p className="login-help">
            Hubungi administrator jika mengalami
            kendala saat masuk.
          </p>

        </div>
      </section>
    </div>
  )
}