import { useState, useEffect, useRef, useCallback } from 'react'
import { apiUrl } from '../api/config'
import { AuthContext, type User } from './auth-context'

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUserState] = useState<User | null>(null)
    const [loading, setLoading] = useState(true)
    const epoch = useRef(0)

    const setUser = useCallback((next: User | null | ((current: User | null) => User | null)) => {
        epoch.current += 1
        setUserState((current) => typeof next === 'function' ? next(current) : next)
        setLoading(false)
    }, [])

    useEffect(() => {
        const id = ++epoch.current

        async function fetchUser() {
          try {
            const response = await fetch(apiUrl('/user/me'), {
              method: 'GET',
              credentials: 'include',
            })
            if (epoch.current !== id) return
            if (!response.ok) {
              setUserState(null)
              return
            }
            const data: User = await response.json()
            if (epoch.current !== id) return
            setUserState(data)
          } catch (error) {
            console.error(error)
            if (epoch.current === id) setUserState(null)
          } finally {
            setLoading(false)
          }
        }

        void fetchUser()
      }, [])

    return (
        <AuthContext.Provider value={{ user, loading, setUser }}>
            {children}
        </AuthContext.Provider>
    )
}
