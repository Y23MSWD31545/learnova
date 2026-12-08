import { BrowserRouter, Routes, Route } from 'react-router-dom'
import LandingPage from './pages/LandingPage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import DashboardPage from './pages/DashboardPage'
import AssessmentIntroPage from './pages/AssessmentIntroPage'
import AssessmentPage from './pages/AssessmentPage'
import PracticePage from './pages/PracticePage'
import AssessmentResultPage from './pages/AssessmentResultPage'
import LearningPathPage from './pages/LearningPathPage'
import LessonsPage from './pages/LessonsPage'
import ProgressPage from './pages/ProgressPage'
import ProfilePage from './pages/ProfilePage'
import RecommendationsPage from './pages/RecommendationsPage'
import AITutorPage from './pages/AITutorPage'
import PrivateRoute from './components/auth/PrivateRoute'
import './App.css'

/**
 * App — root component with all Learnova routes.
 */
function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* Protected Dashboard & Learning */}
        <Route path="/dashboard" element={<PrivateRoute><DashboardPage /></PrivateRoute>} />
        <Route path="/learning-path" element={<PrivateRoute><LearningPathPage /></PrivateRoute>} />
        <Route path="/lessons" element={<PrivateRoute><LessonsPage /></PrivateRoute>} />
        <Route path="/lessons/:contentId" element={<PrivateRoute><LessonsPage /></PrivateRoute>} />
        <Route path="/practice" element={<PrivateRoute><PracticePage /></PrivateRoute>} />
        <Route path="/progress" element={<PrivateRoute><ProgressPage /></PrivateRoute>} />
        <Route path="/recommendations" element={<PrivateRoute><RecommendationsPage /></PrivateRoute>} />
        <Route path="/ai-tutor" element={<PrivateRoute><AITutorPage /></PrivateRoute>} />
        <Route path="/profile" element={<PrivateRoute><ProfilePage /></PrivateRoute>} />

        {/* Protected Assessment flow — result MUST come before /:assessmentId */}
        <Route path="/assessment/result/:attemptId" element={<PrivateRoute><AssessmentResultPage /></PrivateRoute>} />
        <Route path="/assessment/:assessmentId" element={<PrivateRoute><AssessmentIntroPage /></PrivateRoute>} />
        <Route path="/assessment/:assessmentId/attempt/:attemptId" element={<PrivateRoute><AssessmentPage /></PrivateRoute>} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
