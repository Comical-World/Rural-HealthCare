import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider }    from './context/AuthContext'
import { LanguageProvider } from './context/LanguageContext'
import ProtectedRoute from './components/ProtectedRoute'
import AppLayout      from './components/AppLayout'

import LoginPage      from './pages/LoginPage'
import RegisterPage   from './pages/RegisterPage'
import DashboardPage  from './pages/DashboardPage'
import DoctorsPage    from './pages/DoctorsPage'
import PatientsPage   from './pages/PatientsPage'
import RecordsPage    from './pages/RecordsPage'
import AiConsultPage  from './pages/AiConsultPage'
import NotFoundPage   from './pages/NotFoundPage'

const Guard = ({ children }) => (
  <ProtectedRoute><AppLayout>{children}</AppLayout></ProtectedRoute>
)

export default function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <Routes>
          {/* Public */}
          <Route path="/login"    element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Protected */}
          <Route path="/dashboard"  element={<Guard><DashboardPage /></Guard>} />
          <Route path="/doctors"    element={<Guard><DoctorsPage /></Guard>} />
          <Route path="/patients"   element={<Guard><PatientsPage /></Guard>} />
          <Route path="/records"    element={<Guard><RecordsPage /></Guard>} />
          <Route path="/ai-consult" element={<Guard><AiConsultPage /></Guard>} />

          <Route path="/"  element={<Navigate to="/dashboard" replace />} />
          <Route path="*"  element={<NotFoundPage />} />
        </Routes>
      </AuthProvider>
    </LanguageProvider>
  )
}
