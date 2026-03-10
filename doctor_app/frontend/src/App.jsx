import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { HealthProvider } from './contexts/HealthContext';
import Login from './components/auth/Login';
import DoctorLayout from './components/layout/DoctorLayout';
import PatientList from './components/doctor/PatientList';
import PatientSummary from './components/doctor/PatientSummary';
import DoctorHome from './components/doctor/DoctorHome';
import DoctorConsultations from './components/doctor/DoctorConsultations';
import DoctorCommunications from './components/doctor/DoctorCommunications';
import ScanReportAnalysis from './components/doctor/ScanReportAnalysis';

const PrivateRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  if (!user) {
    return <Navigate to="/login" />;
  }

  const role = user.role?.value || user.role?.name || user.role;
  const isDoctor = String(role).toLowerCase().trim() === 'doctor';

  if (!isDoctor) {
    console.warn("Access Denied Details:", {
      expected: 'doctor',
      received: role,
      userObject: user
    });
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 p-4">
        <div className="bg-white p-8 rounded-2xl shadow-xl text-center max-w-sm">
          <div className="text-red-500 text-5xl mb-4">⚠️</div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Access Denied</h2>
          <p className="text-gray-500 mb-6">This section is for Doctors only. Your current role is recognized as: <b>{String(role)}</b></p>
          <button onClick={() => window.location.href = '/login'} className="bg-primary text-white px-6 py-2 rounded-lg font-bold">Back to Login</button>
        </div>
      </div>
    );
  }

  return children;
};

function App() {
  return (
    <Router>
      <AuthProvider>
        <HealthProvider>
          <Routes>
            <Route path="/login" element={<Login />} />

            {/* Doctor Routes Only */}
            <Route path="/" element={
              <PrivateRoute>
                <DoctorLayout />
              </PrivateRoute>
            }>
              <Route index element={<DoctorHome />} />
              <Route path="dashboard" element={<DoctorHome />} />
              <Route path="patients" element={<PatientList />} />
              <Route path="patients/:id" element={<PatientSummary />} />
              <Route path="consultations" element={<DoctorConsultations />} />
              <Route path="communications" element={<DoctorCommunications />} />
              <Route path="scan-analysis" element={<ScanReportAnalysis />} />
            </Route>

            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </HealthProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;
