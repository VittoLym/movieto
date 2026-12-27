import { ref, computed } from 'vue'
import { auth, getToken, setToken, removeToken } from '../services/api'

const user = ref(null)
const isAuthenticated = computed(() => Boolean(user.value && getToken()))

function restoreSession() {
  const token = getToken()
  if (!token) {
    user.value = null
    return null
  }
  try {
    const savedUser = localStorage.getItem('user')
    if (savedUser) {
      user.value = JSON.parse(savedUser)
      return user.value
    }
  } catch {
    removeToken()
    localStorage.removeItem('user')
    user.value = null
  }
  return null
}

restoreSession()

export function useAuth() {
  const register = async (userData) => {
    try {
      const response = await auth.register(userData)
      const { token, user: profile } = response || {}
      if (!token) {
        return { success: false, error: 'Respuesta inesperada del servidor.' }
      }
      setToken(token, Boolean(userData.rememberMe))
      user.value = profile || { name: userData.name, email: userData.email }
      localStorage.setItem('user', JSON.stringify(user.value))
      return { success: true, user: user.value }
    } catch (err) {
      return { success: false, error: err.message, kind: err.kind }
    }
  }

  const login = async (credentials) => {
    try {
      const response = await auth.login(credentials)
      const { token, user: profile } = response || {}
      if (!token) {
        return { success: false, error: 'Respuesta inesperada del servidor.' }
      }
      setToken(token, Boolean(credentials.rememberMe))
      user.value = profile || { email: credentials.email }
      localStorage.setItem('user', JSON.stringify(user.value))
      return { success: true, user: user.value }
    } catch (err) {
      return { success: false, error: err.message, kind: err.kind }
    }
  }

  const logout = () => {
    removeToken()
    localStorage.removeItem('user')
    user.value = null
  }

  const updateUser = (updatedData) => {
    user.value = { ...(user.value || {}), ...updatedData }
    localStorage.setItem('user', JSON.stringify(user.value))
  }

  return {
    user,
    isAuthenticated,
    register,
    login,
    logout,
    updateUser,
    loadUserFromToken: restoreSession,
  }
}