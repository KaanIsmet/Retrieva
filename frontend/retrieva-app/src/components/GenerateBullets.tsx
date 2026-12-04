import { useState } from "react";

interface GenerateBulletsProps {
    readme: string;
}

export default function GenerateBullets({ readme }: GenerateBulletsProps) {
    const [answer, setAnswer] = useState('')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const canGenerate = readme.trim().length > 0 && !loading

    const handleGenerateBullets = async () => {
        if (!readme.trim()) {
            return
        }
        setLoading(true)
        setError(null)
        try {
            const response = await fetch('http://localhost:8000/document/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ message: readme, task: 'bullets' }),
                credentials: 'include',
            })
            const data = await response.json()
            if (!response.ok || data.answer == null) {
                throw new Error('Failed to generate bullets')
            }
            setAnswer(data.answer)
        } catch (error) {
            console.error(error)
            setError('Failed to generate bullets')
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
