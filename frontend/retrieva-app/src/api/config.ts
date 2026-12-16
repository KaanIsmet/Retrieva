const configured = import.meta.env.VITE_API_URL ?? 'http://localhost:8000'

export const API_URL = configured.replace(/\/$/, '')

export function apiUrl(path: string): string {
    const suffix = path.startsWith('/') ? path : `/${path}`
    return `${API_URL}${suffix}`
}
