import type { User } from '../auth/auth-context'

export type ChatTask = 'coach' | 'bullets' | 'star'

export type ChatResult = {
    answer: string
    calls_remaining: number
    calls_reset_at: string
}

export async function postChat(message: string, task: ChatTask = 'coach'): Promise<ChatResult> {
    try {
        const response = await fetch('https://retrieva-production.up.railway.app/document/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({ message, task }),
        })
        if (!response.ok) {
            throw new Error('Request failed')
        }
        const data = await response.json()
        return {
            answer: data.answer,
            calls_remaining: data.calls_remaining,
            calls_reset_at: data.calls_reset_at,
        }
    } catch {
        throw new Error('Request failed')
    }
}

export function withCalls(current: User | null, result: ChatResult): User | null {
    if (!current) {
        return current
    }
    const samePeriod = current.calls_reset_at === result.calls_reset_at
    return {
        ...current,
        calls_remaining: samePeriod
            ? Math.min(current.calls_remaining, result.calls_remaining)
            : result.calls_remaining,
        calls_reset_at: result.calls_reset_at,
    }
}
