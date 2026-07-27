// frontend/src/App.jsx
import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from './contexts/ThemeContext';
import { AuthProvider } from './contexts/AuthContext';
import Login from './components/auth/Login';
import Register from './components/auth/Register';
import DashboardContributor from './components/dashboard/DashboardContributor';
import DashboardAdmin from './components/dashboard/DashboardAdmin';
import ContributionScreen from './components/contributions/ContributionScreen';
import DepositScreen from './components/deposits/DepositScreen';
import SupportScreen from './components/support/SupportScreen';
import ProfileScreen from './components/profile/ProfileScreen';
import ReportScreen from './components/reports/ReportScreen';
import BottomMenu from './components/common/BottomMenu';
import './styles/global.css';
import './styles/glassmorphism.css';

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router>
          <div className="app-container">
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/dashboard" element={<DashboardContributor />} />
              <Route path="/admin" element={<DashboardAdmin />} />
              <Route path="/contributions" element={<ContributionScreen />} />
              <Route path="/deposits" element={<DepositScreen />} />
              <Route path="/support" element={<SupportScreen />} />
              <Route path="/profile" element={<ProfileScreen />} />
              <Route path="/reports" element={<ReportScreen />} />
              <Route path="/" element={<DashboardContributor />} />
            </Routes>
            <BottomMenu />
          </div>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;