import { Link, Navigate } from 'react-router-dom'
import { useState, useEffect } from 'react'
import Sidebar from '../components/Sidebar'
import arrow from '../assets/arrow.svg'
import GenerateBullets from '../components/GenerateBullets'
import GenerateStars from '../components/GenerateStars'
import { postChat, withCalls } from '../api/chat'
import { apiUrl } from '../api/config'
import { useAuth, type User } from '../auth/auth-context'

export type GithubData = {
  username: string,
  repoName: string
}

export default function BulletStoryStudioPage(repo: GithubData) {

  const [readme, setReadme] = useState<string>('')
  const [prompts, setPrompts] = useState<string[]>([])
  const [responses, setResponses] = useState<string[]>([])
  const [message, setMessage] = useState('')
  const [coachError, setCoachError] = useState<string | null>(null)

  useEffect(() => {
    const username = repo.username
    const repoName = repo.repoName
    if (!username || !repoName) {
      return
    }

    let cancelled = false
    async function fetchData() {
      const url = `https://api.github.com/repos/${encodeURIComponent(username)}/${encodeURIComponent(repoName)}/readme`
      const response = await fetch(url, {
        headers: {
          'Accept': 'application/vnd.github.raw'
        }
      })
      if (!response.ok) {
        console.error("Unable to fetch github api")
        return
      }
      const text = await response.text()
      if (!cancelled) {
        setReadme(text)
      }
    }
    fetchData()
    return () => {
      cancelled = true
    }
  }, [repo.username, repo.repoName])

  const { user, loading, setUser } = useAuth()

  useEffect(() => {
    let cancelled = false
    async function refreshAllowance() {
      try {
        const response = await fetch(apiUrl('/user/me'), {
          credentials: 'include',
        })
        if (!response.ok) return
        const data: User = await response.json()
        if (!cancelled) setUser(data)
      } catch (error) {
        console.error(error)
      }
    }
    void refreshAllowance()
    return () => {
      cancelled = true
    }
  }, [setUser])

  if (loading) {
    return <div>Loading...</div>
  }
  if (!user) {
    return <Navigate to="/login" replace />
  }

  const remaining = user.calls_remaining ?? 0
  const outOfCalls = remaining <= 0

  const handleAskAI = async (message: string) => {
    try {
      if (message.trim() === '' || outOfCalls) {
        return
      }
      setCoachError(null)
      const result = await postChat(message, 'coach')
      setPrompts((current) => [...current, message])
      setResponses((current) => [...current, result.answer])
      setUser((current) => withCalls(current, result))
      setMessage('')
    } catch (error) {
      console.error(error)
      setCoachError(error instanceof Error ? error.message : 'Failed to ask AI')
    }
  }

  return (
    <>
      <main className="ml-96! mr-0! w-[calc(100%-24rem)]! max-w-none!">
        <Sidebar />
        <div className="flex justify-between gap-4">
          <div className="w-3/4">
          <h1>Make your work speak for you</h1>
          <p>A first draft grounded in your project. You have the final word.</p>
          <p className="text-sm text-[#5c6b66]">
            {outOfCalls
              ? `No calls left this month. Resets ${formatReset(user.calls_reset_at)}.`
              : `${remaining} of ${user.calls_limit} calls left this month. Resets ${formatReset(user.calls_reset_at)}.`}
          </p>
          <Link to="/your-work" className="text-sm text-[#5c6b66]">Back to your work</Link>
          <section className="mt-8">
            <div className="mb-4 flex items-baseline justify-between gap-4">
              <h2 className="text-xl">Resume bullets</h2>
              
            </div>
            <GenerateBullets readme={readme} />
            <div>
              <h2>Interview story · STAR starter</h2>
              <p>STAR = Situation, Task, Action, Result. Start with what we know.</p>
              <GenerateStars readme={readme} />
              <div className="flex flex-col items-center gap-2 mt-4 bg-[#F4F2EA] rounded-lg p-2 min-h-24">
                <h3 className="text-sm font-bold text-left px-4">Your AI writing coach:</h3>
                <div className="flex flex-col w-full items-center gap-2">
                  {prompts.map((prompt, index) => (
                    <div className="flex flex-col gap-2" key={index}>
                      <p className="text-sm font-bold px-4 bg-[#ECEEE4] rounded-lg p-2 w-1/2 self-end">{prompt}</p>
                      <h4 className="text-sm font-bold px-4 rounded-lg p-2 w-1/2 self-start">Assistant:</h4>
                      <p className="text-sm text-left px-4">{responses[index]}</p>
                    </div>
                  ))}
                  <div className="flex w-full items-center gap-2">
                    <textarea
                      placeholder="Ask for help, share your process, and write down what you've learned."
                      className="w-full border border-[#E4E1D8] bg-white rounded-lg p-2 resize-none"
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                    />
                    <button
                      type="button"
                      onClick={() => handleAskAI(message)}
                      disabled={outOfCalls}
                      className="bg-[#1c2422] text-white rounded-lg p-2 disabled:opacity-40"
                    >
                      <img src={arrow} alt="arrow" className="w-6 h-6" />
                    </button>
                  </div>
                  {coachError && <p className="text-sm">{coachError}</p>}
                </div>
              </div>
            </div>
        </section>
        </div>
        </div>
      </main>
    </>
  )
}

function formatReset(iso: string): string {
  return new Date(iso).toLocaleDateString(undefined, {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  })
}