
import { supabase } from '../lib/supabase'


// =============================================
// CHANGE PASSWORD
// =============================================

export async function changePassword({
  currentPassword,
  newPassword,
  confirmPassword,
}) {

  // Validasi input

  if (!currentPassword || !newPassword || !confirmPassword) {
    throw new Error(
      'Seluruh kolom password wajib diisi.'
    )
  }

  if (newPassword.length < 8) {
    throw new Error(
      'Password baru minimal 8 karakter.'
    )
  }

  if (newPassword !== confirmPassword) {
    throw new Error(
      'Konfirmasi password baru tidak sesuai.'
    )
  }

  if (currentPassword === newPassword) {
    throw new Error(
      'Password baru harus berbeda dari password saat ini.'
    )
  }


  // Mengambil pengguna yang sedang login

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser()

  if (userError || !user?.email) {
    throw new Error(
      'Session tidak valid. Silakan login kembali.'
    )
  }


  // Verifikasi password saat ini

  const {
    data: verifiedData,
    error: verificationError,
  } = await supabase.auth.signInWithPassword({
    email: user.email,
    password: currentPassword,
  })

  if (verificationError) {
    if (verificationError.code === 'invalid_credentials') {
      throw new Error(
        'Password saat ini tidak sesuai.'
      )
    }

    throw verificationError
  }

  if (verifiedData.user?.id !== user.id) {
    throw new Error(
      'Identitas akun tidak sesuai.'
    )
  }


  // Memperbarui password melalui Supabase Auth

  const { data, error } =
    await supabase.auth.updateUser({
      password: newPassword,
    })

  if (error) throw error

  return data
}
