import { createContext, useContext } from 'react'

export interface User {
    id: string
    username: string
    email: string
    created_at: string
    calls_remaining: number
    calls_reset_at: string
    calls_limit: number
}

export const AuthContext = createContext<{
    user: User | null
    loading: boolean
    setUser: (user: User | null | ((current: User | null) => User | null)) => void
}>({
    user: null,
    loading: true,
    setUser: () => {},
})

export function useAuth() {
    return useContext(AuthContext)
}
