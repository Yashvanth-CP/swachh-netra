import { Toaster } from 'react-hot-toast'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import ProtectedRoute from './components/ProtectedRoute'
import { AuthProvider } from './context/AuthContext'
import { NotificationProvider } from './context/NotificationContext'
import AdminLayout from './layouts/AdminLayout'
import CitizenLayout from './layouts/CitizenLayout'
import CrewLayout from './layouts/CrewLayout'
import PublicLayout from './layouts/PublicLayout'
import AdminComplaintsPage from './pages/admin/AdminComplaintsPage'
import AdminCrewsPage from './pages/admin/AdminCrewsPage'
import AdminDashboardPage from './pages/admin/AdminDashboardPage'
import AdminMapPage from './pages/admin/AdminMapPage'
import ComplaintDetailPage from './pages/citizen/ComplaintDetailPage'
import MyComplaintsPage from './pages/citizen/MyComplaintsPage'
import ReportComplaintPage from './pages/citizen/ReportComplaintPage'
import CrewTasksPage from './pages/crew/CrewTasksPage'
import LandingPage from './pages/public/LandingPage'
import LoginPage from './pages/public/LoginPage'
import RegisterPage from './pages/public/RegisterPage'
import TransparencyPage from './pages/public/TransparencyPage'
import ProfilePage from './pages/shared/ProfilePage'

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <NotificationProvider>
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 3500,
              style: {
                background: '#FFFFFF',
                color: '#1E293B',
                border: '1px solid #E2E8F0',
                fontSize: '13px',
              },
            }}
          />

          <Routes>
            {/* Public routes */}
            <Route element={<PublicLayout />}>
              <Route path="/" element={<LandingPage />} />
              <Route path="/transparency" element={<TransparencyPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
            </Route>

            {/* Citizen routes */}
            <Route
              path="/citizen"
              element={
                <ProtectedRoute allowedRoles={['citizen']}>
                  <CitizenLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<MyComplaintsPage />} />
              <Route path="report" element={<ReportComplaintPage />} />
              <Route path="complaints/:id" element={<ComplaintDetailPage />} />
              <Route path="profile" element={<ProfilePage />} />
            </Route>

            {/* Admin routes */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<AdminDashboardPage />} />
              <Route path="map" element={<AdminMapPage />} />
              <Route path="complaints" element={<AdminComplaintsPage />} />
              <Route path="crews" element={<AdminCrewsPage />} />
              <Route path="profile" element={<ProfilePage />} />
            </Route>

            {/* Crew routes */}
            <Route
              path="/crew"
              element={
                <ProtectedRoute allowedRoles={['crew']}>
                  <CrewLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<CrewTasksPage />} />
              <Route path="profile" element={<ProfilePage />} />
            </Route>

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </NotificationProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
