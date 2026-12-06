import type { User } from '../auth/auth-context'

export type ChatTask = 'coach' | 'bullets' | 'star'

export type ChatResult = {
    answer: string
    calls_remaining: number
    calls_reset_at: string
}

export async function postChat(message: string, task: ChatTask = 'coach'): Promise<ChatResult> {
    const response = await fetch('http://localhost:8000/document/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ message, task }),
    })

    let data: Partial<ChatResult> & { detail?: unknown } = {}
    try {
        data = await response.json()
    } catch {
        data = {}
    }

    if (
        !response.ok
        || data.answer == null
        || data.calls_remaining == null
        || data.calls_reset_at == null
    ) {
        const detail = typeof data.detail === 'string' ? data.detail : 'Request failed'
        throw new Error(detail)
    }

    return {
        answer: data.answer,
        calls_remaining: data.calls_remaining,
        calls_reset_at: data.calls_reset_at,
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
