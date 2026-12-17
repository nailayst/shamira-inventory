import {
  createContext,
  useContext,
  useEffect,
  useState,
} from 'react'
import { supabase } from '../lib/supabase'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [profile, setProfile] = useState(null)
  const [initialized, setInitialized] = useState(false)
  const [profileLoading, setProfileLoading] = useState(false)
  const [authError, setAuthError] = useState('')

  // Memantau session pengguna
  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(
      (_event, currentSession) => {
        setSession(currentSession)
        setInitialized(true)
      }
    )

    return () => subscription.unsubscribe()
  }, [])

  const userId = session?.user?.id

  // Mengambil profil pengguna
  useEffect(() => {
    let active = true

    setProfile(null)
    setAuthError('')

    if (!userId) {
      setProfileLoading(false)
      return
    }

    async function loadProfile() {
      setProfileLoading(true)

      try {
        const { data, error } = await supabase
          .from('user')
          .select(`
            id_user,
            auth_user_id,
            nama_user,
            username,
            id_role,
            role (
              nama_role
            )
          `)
          .eq('auth_user_id', userId)
          .single()

        if (error) throw error

        if (active) {
          setProfile(data)
        }
      } catch (error) {
        if (active) {
          setAuthError(
            'Profil pengguna gagal dimuat.'
          )
          console.error(error.message)
        }
      } finally {
        if (active) {
          setProfileLoading(false)
        }
      }
    }

    loadProfile()

    return () => {
      active = false
    }
  }, [userId])

  // Login
  async function login(email, password) {
    const { data, error } =
      await supabase.auth.signInWithPassword({
        email,
        password,
      })

    if (error) throw error

    return data
  }

  // Logout
  async function logout() {
    const { error } =
      await supabase.auth.signOut()

    if (error) throw error
  }

  const currentProfile =
    profile?.auth_user_id === userId
      ? profile
      : null

  const role =
    currentProfile?.role?.nama_role ?? null

  const loading =
    !initialized ||
    Boolean(
      userId &&
      (
        profileLoading ||
        (!currentProfile && !authError)
      )
    )

  const value = {
    session,
    user: session?.user ?? null,
    profile: currentProfile,
    role,
    loading,
    authError,
    login,
    logout,
    isAuthenticated: Boolean(
      session && currentProfile && role
    ),
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error(
      'useAuth harus digunakan di dalam AuthProvider.'
    )
  }

  return context
}