
import { useState } from 'react'

import {
  UserRound,
  ShieldCheck,
  Eye,
  EyeOff,
  LockKeyhole,
  Save,
} from 'lucide-react'

import { useAuth } from '../context/AuthContext'

import {
  changePassword,
} from '../services/profileService'

import '../styles/profile.css'


// =============================================
// PASSWORD FIELD
// =============================================

function PasswordField({
  label,
  name,
  value,
  onChange,
  placeholder,
  autoComplete,
  disabled,
}) {
  const [visible, setVisible] = useState(false)

  return (
    <div className="profile-form-group">

      <label htmlFor={name}>
        {label}
      </label>

      <div className="profile-password-input">

        <LockKeyhole size={18} />

        <input
          id={name}
          name={name}
          type={visible ? 'text' : 'password'}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          autoComplete={autoComplete}
          disabled={disabled}
          required
        />

        <button
          type="button"
          className="profile-password-toggle"
          aria-label={
            visible
              ? 'Sembunyikan password'
              : 'Tampilkan password'
          }
          aria-pressed={visible}
          onClick={() => setVisible(!visible)}
        >
          {visible
            ? <EyeOff size={19} />
            : <Eye size={19} />}
        </button>

      </div>

    </div>
  )
}


// =============================================
// PROFILE PAGE
// =============================================

export default function Profile() {

  const { user, profile, role } = useAuth()

  const [form, setForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  })

  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')


  // =============================================
  // USER INFORMATION
  // =============================================

  const name = profile?.nama_user || 'Pengguna'

  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0))
    .join('')
    .toUpperCase()

  const accountInformation = [
    {
      label: 'Nama Lengkap',
      value: profile?.nama_user || '-',
    },
    {
      label: 'Username',
      value: profile?.username || '-',
    },
    {
      label: 'Email',
      value: user?.email || '-',
    },
    {
      label: 'Role',
      value: role || '-',
    },
  ]


  // =============================================
  // FORM HANDLER
  // =============================================

  function handleChange(event) {
    const { name, value } = event.target

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }))

    setError('')
    setSuccess('')
  }


  // =============================================
  // RESET FORM
  // =============================================

  function resetForm() {
    setForm({
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    })

    setError('')
    setSuccess('')
  }


  // =============================================
  // CHANGE PASSWORD
  // =============================================

  async function handleSubmit(event) {
    event.preventDefault()

    if (saving) return

    setError('')
    setSuccess('')
    setSaving(true)

    try {

      await changePassword(form)

      setForm({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      })

      setSuccess(
        'Password berhasil diperbarui.'
      )

    } catch (err) {

      setError(
        err.message ||
        'Gagal memperbarui password.'
      )

    } finally {

      setSaving(false)

    }
  }


  // =============================================
  // PAGE
  // =============================================

  return (
    <div className="profile-page">

      {/* PAGE HEADER */}

      <div className="profile-header">

        <h1>Profil Akun</h1>

        <p>
          Lihat informasi akun dan kelola
          keamanan akun Anda.
        </p>

      </div>


      {/* ACCOUNT CARD */}

      <div className="profile-card">

        <div className="profile-identity">

          <div className="profile-avatar">
            {initials}
          </div>

          <div className="profile-identity-info">

            <h2>{name}</h2>

            <p>
              Shamira Daily Wear · Inventory
            </p>

            <span className="profile-role-badge">
              {role}
            </span>

          </div>

        </div>


        {/* ACCOUNT INFORMATION */}

        <div className="profile-section">

          <div className="profile-section-heading">

            <div className="profile-section-icon">
              <UserRound size={23} />
            </div>

            <div>

              <h3>Informasi Akun</h3>

              <p>
                Informasi pengguna yang terdaftar
                dalam sistem.
              </p>

            </div>

          </div>

          <div className="profile-information-grid">

            {accountInformation.map((item) => (

              <div
                className="profile-information-item"
                key={item.label}
              >

                <span>{item.label}</span>

                <div className="profile-information-value">
                  {item.value}
                </div>

              </div>

            ))}

          </div>

          <div className="profile-information-note">
            Informasi akun hanya dapat dilihat
            dan tidak dapat diubah melalui
            halaman ini.
          </div>

        </div>

      </div>


      {/* SECURITY CARD */}

      <div className="profile-card">

        <div className="profile-section">

          <div className="profile-section-heading">

            <div className="profile-section-icon security">
              <ShieldCheck size={23} />
            </div>

            <div>

              <h3>Keamanan Akun</h3>

              <p>
                Kelola password untuk menjaga
                keamanan akun Anda.
              </p>

            </div>

          </div>


          {/* NOTIFICATIONS */}

          {error && (
            <div
              className="products-error"
              role="alert"
            >
              {error}
            </div>
          )}

          {success && (
            <div
              className="products-success"
              role="status"
            >
              {success}
            </div>
          )}


          {/* PASSWORD FORM */}

          <form
            className="profile-password-form"
            onSubmit={handleSubmit}
          >

            <PasswordField
              label="Password Saat Ini"
              name="currentPassword"
              value={form.currentPassword}
              onChange={handleChange}
              placeholder="Masukkan password saat ini"
              autoComplete="current-password"
              disabled={saving}
            />

            <PasswordField
              label="Password Baru"
              name="newPassword"
              value={form.newPassword}
              onChange={handleChange}
              placeholder="Masukkan password baru"
              autoComplete="new-password"
              disabled={saving}
            />

            <PasswordField
              label="Konfirmasi Password Baru"
              name="confirmPassword"
              value={form.confirmPassword}
              onChange={handleChange}
              placeholder="Masukkan kembali password baru"
              autoComplete="new-password"
              disabled={saving}
            />


            {/* PASSWORD REQUIREMENTS */}

            <div className="profile-password-note">

              <ShieldCheck size={19} />

              <div>

                <strong>Ketentuan Password</strong>

                <ul>
                  <li>
                    Minimal 8 karakter.
                  </li>

                  <li>
                    Berbeda dari password saat ini.
                  </li>

                  <li>
                    Konfirmasi harus sesuai
                    dengan password baru.
                  </li>
                </ul>

              </div>

            </div>


            {/* FORM ACTIONS */}

            <div className="profile-form-actions">

              <button
                type="button"
                className="profile-reset-button"
                onClick={resetForm}
                disabled={saving}
              >
                Reset
              </button>

              <button
                type="submit"
                className="product-primary"
                disabled={saving}
              >
                <Save size={18} />

                {saving
                  ? 'Menyimpan...'
                  : 'Simpan Password'}
              </button>

            </div>

          </form>

        </div>

      </div>

    </div>
  )
}