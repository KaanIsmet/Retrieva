import { Link, Navigate } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import { useState } from 'react'
import UploadFile, { type ResumeUploadStatus } from '../components/UploadFile'
import repoIcon from '../assets/repo.svg'
import { useAuth } from '../auth/auth-context'

type ProjectRow = {
  projectName: string
  evidenceFound: string
  status: string
}

type GithubAccount = {
  githubName: string
  repos: ProjectRow[]
}

type GithubRepo = {
  name?: string
  description?: string | null
}

export default function YourWorkPage() {
  const { user, loading } = useAuth()
  
  const [githubConnected, setGithubConnected] = useState(false)
  const [resumeAdded, setResumeAdded] = useState(false)
  const [isImporting, setIsImporting] = useState(false)
  const [resumeName, setResumeName] = useState('')
  const [resumeError, setResumeError] = useState('')
  const [githubUsername, setGithubUsername] = useState('')
  const [githubError, setGithubError] = useState('')

  const [githubData, setGithubData] = useState<GithubAccount[]>([])
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null)
  const repos = githubData[0]?.repos ?? []
  const selectedRepo = selectedIndex != null ? repos[selectedIndex] : undefined
  const studioPath = githubData[0]?.githubName && selectedRepo
    ? `/studio/${encodeURIComponent(githubData[0].githubName)}/${encodeURIComponent(selectedRepo.projectName)}`
    : null

  if (loading) {
    return <div>Loading...</div>
  }
  if (!user) {
    return <Navigate to="/login" replace />
  }

  const handleUploadResume = ({ name, ok, message }: ResumeUploadStatus) => {
    setIsImporting(false)
    if (ok) {
      setResumeName(name)
      setResumeAdded(true)
      setResumeError('')
      return
    }
    setResumeName('')
    setResumeAdded(false)
    setResumeError(message)
  }

  const handleRefreshProjects = () => {
    if (githubConnected) {
      handleConnectGithub()
    }
  }

  const handleConnectGithub = async () => {
    const username = githubUsername.trim()
    if (!username) {
      setGithubError('Enter a GitHub username.')
      setGithubConnected(false)
      return
    }

    setGithubError('')
    try {
      const profileResponse = await fetch(`https://api.github.com/users/${username}`)
      if (!profileResponse.ok) {
        setGithubError('Could not find that GitHub user.')
        setGithubConnected(false)
        setGithubData([])
        return
      }
      const profileData: { login?: string; name?: string | null } = await profileResponse.json()



      const reposResponse = await getGithubRepos(username)
      if (reposResponse.length === 0) {
        setGithubError('Could not load repositories.')
        setGithubConnected(false)
        setGithubData([])
        return
      }
      setGithubData([{
        githubName: profileData.login ?? username,
        repos: reposResponse.map((repo: GithubRepo) => ({
          projectName: repo.name ?? 'Untitled',
          evidenceFound: repo.description ?? 'No description',
          status: 'Ready',
        })),
      }])
      setSelectedIndex(null)
      setGithubConnected(true)
    } catch (error) {
      console.error(error)
      setGithubError('Could not reach GitHub.')
      setGithubConnected(false)
    }
  }
  
  return (
    <main>
      <Sidebar />
      <div className='flex flex-col gap-4 mx-8 my-8'>
        <h1 className='text-2xl font-bold'>Start with what you've built.</h1>
        <p className='text-gray-500'>Class projects, side projects, unfinished ideas. There's a story in your work.</p>
        <div className="grid w-full grid-cols-1 items-center gap-2 rounded-lg bg-[#F4F2EA] px-4 py-2.5 text-[13px] text-[#1c2422] sm:grid-cols-3">
          <span className="inline-flex items-center gap-2">
            {githubConnected ? <StatusCheck /> : <StatusDash />}
            {githubConnected ? 'GitHub connected' : 'Connect your GitHub'}
          </span>
          <span className="inline-flex items-center gap-2 sm:justify-center">
            {resumeAdded ? <StatusCheck /> : <StatusDash />}
            {resumeAdded ? 'Resume added' : 'Add your resume'}
          </span>
          <span className="font-semibold sm:justify-self-end">03 Choose your project</span>
        </div>
        <div className='flex gap-4'>
          <div className='rounded-lg bg-[#F4F2EA] px-4 py-2.5 text-[13px] text-[#1c2422] border border-[#D6D3CA] w-1/2'>
            <h2 className='text-lg font-bold flex items-center gap-2'><img src={repoIcon} alt="Github" className='w-8 h-8' /> Github</h2>
            <span className="text-gray-500">
              {githubConnected && githubData[0] ? `Connected · @${githubData[0].githubName}` : 'Connect your GitHub'}
            </span>
            {githubError ? <p className="text-sm text-red-700 py-2">{githubError}</p> : null}
            <form className='flex flex-col gap-2' onSubmit={(e) => {
              e.preventDefault()
              handleConnectGithub()
            }}>
              <label htmlFor="github-connect" className='text-sm'>Github Username</label>
              <div className='flex items-center gap-2'>
                <input value={githubUsername} onChange={(e) => setGithubUsername(e.target.value)} type="text" id="github-connect" className='w-full p-2 border border-[#D6D3CA] bg-white rounded-md' placeholder='Enter your Github username' />
                <button type='submit' className='text-sm bg-black text-white rounded-md px-4 py-2'>Connect</button>
              </div>
            </form>
            <p className='text-sm text-gray-500 py-4'>We access your repositories that are public only.</p>
          </div>
          <div className='flex flex-col gap-4 w-1/2'>
            <div className='rounded-lg px-4 py-2.5 text-[13px] text-[#1c2422] border border-[#D6D3CA] w-full'>
              <h2 className='text-lg font-bold'>Your resume</h2>
              <span className="text-gray-500">
                {resumeAdded && resumeName ? `Added · ${resumeName}` : 'Add your resume'}
              </span>
              {resumeError ? <p className="text-sm text-red-700 py-2">{resumeError}</p> : null}
              <UploadFile 
                isImporting={isImporting}
                onImportComplete={handleUploadResume}
              />
            </div>
          </div>
        </div>
      </div>
      <div>
        <div className='flex gap-8 justify-between'>
          <h2 className='text-lg font-bold'>Your projects</h2>
          <button className='text-sm' onClick={handleRefreshProjects}>Refresh projects ↗</button>
        </div>
        <p>A good project should be a mix of complexity and relevance to your interests.</p>
      </div>
      <div className='border border-[#D6D3CA] rounded-lg p-4 my-4'>
        <DataTable data={repos} selectedIndex={selectedIndex} onSelect={setSelectedIndex} />
      </div>
      <div className='bg-[#70B3AB] text-white! rounded-lg p-4 my-4 flex justify-between items-center'>
        <div className='flex flex-col gap-2'>
          <h2 className='text-lg font-bold'>One project. A stronger starting point.</h2>
          <p className='text-sm text-gray-500'>A good project should be a mix of complexity and relevance to your interests.</p>
        </div>
        {studioPath ? (
          <Link to={studioPath} className='text-sm font-semibold bg-black text-white rounded-md px-4 py-2'>Build my bullets & story →</Link>
        ) : (
          <span className='text-sm font-semibold bg-black text-white rounded-md px-4 py-2 opacity-40'>Select a project</span>
        )}
      </div>
    </main>
  )
}

function DataTable({
  data,
  selectedIndex,
  onSelect,
}: {
  data: ProjectRow[]
  selectedIndex: number | null
  onSelect: (index: number | null) => void
}) {
  const handleToggle = (index: number) => {
    onSelect(selectedIndex === index ? null : index)
  }

  return (
    <table className='w-full'>
      <thead>
        <tr>
          <th></th>
          <th>PROJECT</th>
          <th>EVIDENCE FOUND</th>
          <th>STATUS</th>
        </tr>
      </thead>
      <tbody>
        {data.length === 0 ? (
          <tr>
            <td colSpan={4} className='py-6 text-sm text-gray-500'>Connect GitHub to see your projects.</td>
          </tr>
        ) : data.map((item, index) => (
          <tr key={item.projectName}>
            <td>
              <input type="checkbox" checked={selectedIndex === index} onChange={() => handleToggle(index)} className='w-4 h-4 cursor-pointer' />
            </td>
            <td>{item.projectName}</td>
            <td>{item.evidenceFound}</td>
            <td>{item.status}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

function StatusCheck() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true" className="shrink-0">
      <path
        d="M3 7.2 5.6 9.8 11 4.2"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function StatusDash() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true" className="shrink-0 text-[#9aa39f]">
      <circle cx="7" cy="7" r="5" fill="none" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  )
}

async function getGithubRepos(username: string) {
  let page = 1
  const repos: GithubRepo[] = []
  while (true) {
    try {
      const response = await fetch(`https://api.github.com/users/${username}/repos?per_page=100&page=${page}`)
      if (!response.ok) {
        throw new Error('Failed to fetch repositories')
    }
    const data: unknown = await response.json()
    if (!Array.isArray(data)) {
      throw new Error('Invalid response format')
    }
    repos.push(...(data as GithubRepo[]))
    if ((data as GithubRepo[]).length < 100) {
        break
      }
      page++
    } catch (error) {
      console.error(error)
      return []
    }
  }
  return repos
}