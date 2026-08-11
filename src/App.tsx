import { Navigate, Route, Routes } from 'react-router-dom'
import { CreateTestPage } from './pages/CreateTestPage'
import { HomePage } from './pages/HomePage'
import { PlayPage } from './pages/PlayPage'
import { ResultPage } from './pages/ResultPage'
import { TestIntroPage } from './pages/TestIntroPage'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/test/:id" element={<TestIntroPage />} />
      <Route path="/play/:id" element={<PlayPage />} />
      <Route path="/result/:id" element={<ResultPage />} />
      <Route path="/create" element={<CreateTestPage />} />
      <Route path="/create/:id" element={<CreateTestPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
