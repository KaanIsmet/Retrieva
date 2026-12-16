import { BrowserRouter as Router, Route, Routes, Navigate, useParams } from 'react-router-dom'

import StudentLandingPage from './pages/StudentLandingPage'
import YourWorkPage from './pages/YourWorkPage'
import LoginPage from './pages/LoginPage'
import SignupPage from './pages/SignupPage'
import RefferalGuide from './pages/RefferalGuide'
import StudioPage from './pages/StudioPage'
import ExamplePage from './pages/ExamplePage'
import Policy from './pages/Policy'
import ServicePage from './pages/ServicePage'

function StudioRoute() {
  const { username = '', repoName = '' } = useParams<{ username: string, repoName: string }>()
  return <StudioPage username={username} repoName={repoName} />
}

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<StudentLandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/your-work" element={<YourWorkPage />} />
        <Route path="/studio" element={<Navigate to="/your-work" replace />} />
        <Route path="/studio/:username/:repoName" element={<StudioRoute />} />
        <Route path="/refferal-guide" element={<RefferalGuide />} />
        <Route path="/example" element={<ExamplePage />} />
        <Route path="/policy" element={<Policy />} />
        <Route path="/service" element={<ServicePage />} />
      </Routes>
    </Router>
  )
}

export default App