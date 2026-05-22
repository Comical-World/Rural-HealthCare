import { createContext, useContext, useState, useEffect, useCallback } from 'react'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(null)
  const [loading, setLoading] = useState(true)

  // Rehydrate from localStorage on mount
  useEffect(() => {
    const storedToken = localStorage.getItem('jwtToken')
    const storedUser  = localStorage.getItem('userData')
    if (storedToken && storedUser) {
      try {
        setToken(storedToken)
        setUser(JSON.parse(storedUser))
      } catch {
        localStorage.removeItem('jwtToken')
        localStorage.removeItem('userData')
      }
    }
    setLoading(false)
  }, [])

  const login = useCallback((authResponse) => {
    const userData = {
      id:       authResponse.userId,
      fullName: authResponse.fullName,
      email:    authResponse.email,
      role:     authResponse.role,
    }
    localStorage.setItem('jwtToken', authResponse.token)
    localStorage.setItem('userData', JSON.stringify(userData))
    setToken(authResponse.token)
    setUser(userData)
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem('jwtToken')
    localStorage.removeItem('userData')
    setToken(null)
    setUser(null)
  }, [])

  const isAdmin = user?.role === 'ADMIN'
  const isAuthenticated = !!token && !!user

  return (
    <AuthContext.Provider value={{
      user, token, loading,
      login, logout,
      isAdmin, isAuthenticated
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
