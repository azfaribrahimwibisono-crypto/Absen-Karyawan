import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { AppLayout } from './components/AppLayout';

// Pages
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { Dashboard } from './pages/Dashboard';
import { EmployeeAttendancePage } from './pages/EmployeeAttendance';
import { StudentAttendancePage } from './pages/StudentAttendance';
import { EmployeeRecapPage } from './pages/EmployeeRecap';
import { StudentRecapPage } from './pages/StudentRecap';
import { StudentDataPage } from './pages/StudentData';
import { UserManagementPage } from './pages/UserManagement';

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />

          {/* Protected App Routes */}
          <Route path="/app" element={<ProtectedRoute />}>
            <Route element={<AppLayout children={<Dashboard />} />}>
              <Route index element={<Dashboard />} />
            </Route>
            
            <Route element={<AppLayout children={<EmployeeAttendancePage />} />}>
              <Route path="absensi-karyawan" element={<EmployeeAttendancePage />} />
            </Route>

            <Route element={<ProtectedRoute allowedRoles={['admin', 'guru']} />}>
              <Route element={<AppLayout children={<StudentAttendancePage />} />}>
                <Route path="absensi-siswa" element={<StudentAttendancePage />} />
              </Route>
              <Route element={<AppLayout children={<StudentRecapPage />} />}>
                <Route path="rekap/siswa" element={<StudentRecapPage />} />
              </Route>
            </Route>

            <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
              <Route element={<AppLayout children={<EmployeeRecapPage />} />}>
                <Route path="rekap/karyawan" element={<EmployeeRecapPage />} />
              </Route>
              <Route element={<AppLayout children={<StudentDataPage />} />}>
                <Route path="data-siswa" element={<StudentDataPage />} />
              </Route>
              <Route element={<AppLayout children={<UserManagementPage />} />}>
                <Route path="user-management" element={<UserManagementPage />} />
              </Route>
            </Route>
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}
