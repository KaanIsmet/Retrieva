import { createContext, useContext } from 'react'

export interface User {
    id: string
    username: string
    email: string
    created_at: string
}

export const AuthContext = createContext<{
    user: User | null
    loading: boolean
    setUser: (user: User | null) => void
}>({
    user: null,
    loading: true,
    setUser: () => {},
})

export function useAuth() {
    return useContext(AuthContext)
}
