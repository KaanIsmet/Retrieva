import { useState } from "react";
import { postChat, withCalls } from "../api/chat";
import { useAuth } from "../auth/auth-context";

interface GenerateBulletsProps {
    readme: string;
}

export default function GenerateBullets({ readme }: GenerateBulletsProps) {
    const [answer, setAnswer] = useState('')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const { user, setUser } = useAuth()
    const outOfCalls = (user?.calls_remaining ?? 0) <= 0
    const canGenerate = readme.trim().length > 0 && !loading && !outOfCalls

    const handleGenerateBullets = async () => {
        if (!readme.trim() || outOfCalls) {
            return
        }
        setLoading(true)
        setError(null)
        try {
            const result = await postChat(readme, 'bullets')
            setAnswer(result.answer)
            setUser((current) => withCalls(current, result))
        } catch (error) {
            console.error(error)
            setError(error instanceof Error ? error.message : 'Failed to generate bullets')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="flex flex-col gap-4">
            <button
                type="button"
                onClick={handleGenerateBullets}
                disabled={!canGenerate}
                className="w-fit rounded-lg bg-[#1c2422] px-3 py-2 text-sm text-white disabled:opacity-40"
            >
                Generate Bullets
            </button>
            {loading && <p>Generating bullets...</p>}
            {error && <p>{error}</p>}
            {answer && <p className="whitespace-pre-wrap">{answer}</p>}
        </div>
    )
}
