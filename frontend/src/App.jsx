import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import Layout from './components/layout';
import LoginPage from './auth/loginPage';
import RegisterPage from './auth/registerPage';
import DashboardPage from './pages/dashboardPage';
import LeadsPage from './pages/leadsPage';
import LeadPage from './pages/leadPage';
import LeadDetailPage from './pages/leadDetailPage';
import RemindersPage from './pages/remindersPage';
import ReportsPage from './pages/reportsPage';
import FollowupsPage from './pages/followupsPage';
import TeamPage from './pages/teamPage';

function PrivateRoute({ children }) {
  const token = localStorage.getItem('token');
  return token ? children : <Navigate to="/login" replace />;
}

function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <Routes>
          {/* Public */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Protected */}
          <Route
            path="/"
            element={
              <PrivateRoute>
                <Layout />
              </PrivateRoute>
            }
          >
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="dashboard" element={<DashboardPage />} />
            <Route path="leads" element={<LeadsPage />} />
            <Route path="leads/add" element={<LeadPage />} />
            <Route path="leads/edit/:id" element={<LeadPage />} />
            <Route path="leads/:id" element={<LeadDetailPage />} />
            <Route path="followups" element={<FollowupsPage />} />
            <Route path="reminders" element={<RemindersPage />} />
            <Route path="reports" element={<ReportsPage />} />
            <Route path="team" element={<TeamPage />} />
          </Route>

          {/* Catch all */}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;
