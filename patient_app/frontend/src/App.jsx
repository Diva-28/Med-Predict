import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { HealthProvider } from './contexts/HealthContext';
import Login from './components/auth/Login';
import PatientLayout from './components/layout/PatientLayout';
import HomeDashboard from './components/patient/HomeDashboard';
import Timeline from './components/patient/Timeline';
import Records from './components/patient/Records';
import Chat from './components/patient/Chat';
import VideoConsultation from './components/patient/VideoConsultation';
import Profile from './components/patient/Profile';
import BookAppointment from './components/patient/BookAppointment';

const PrivateRoute = ({ children }) => {
  const { user, loading, logout } = useAuth();

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  if (!user) {
    return <Navigate to="/login" />;
  }

  const role = user.role?.value || user.role?.name || user.role;
  const isPatient = String(role).toLowerCase().trim() === 'patient';

  if (!isPatient) {
    console.warn("Access Denied Details:", {
      expected: 'patient',
      received: role,
      userObject: user
    });
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 p-4">
        <div className="bg-white p-8 rounded-2xl shadow-xl text-center max-w-sm">
          <div className="text-red-500 text-5xl mb-4">⚠️</div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Access Denied</h2>
          <p className="text-gray-600 mb-2">
            This section is for **Patients** only.
          </p>
          <div className="bg-gray-50 p-4 rounded-xl mb-6 text-left text-sm border border-gray-100">
            <p className="text-gray-500 mb-1">Logged in as:</p>
            <p className="font-mono font-bold text-gray-800">{user.email}</p>
            <p className="text-gray-500 mt-2 mb-1">Detected Role:</p>
            <p className="font-mono font-bold text-red-600">{String(role)}</p>
          </div>
          <button onClick={() => { logout(); window.location.href = '/login' }} className="w-full bg-primary text-white px-6 py-3 rounded-xl font-bold hover:bg-primary-hover transition-colors shadow-lg shadow-primary/20">
            Back to Login
          </button>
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

            {/* Patient Routes Only */}
            <Route path="/" element={
              <PrivateRoute>
                <PatientLayout />
              </PrivateRoute>
            }>
              <Route index element={<HomeDashboard />} />
              <Route path="dashboard" element={<HomeDashboard />} />
              <Route path="timeline" element={<Timeline />} />
              <Route path="records" element={<Records />} />
              <Route path="chat" element={<Chat />} />
              <Route path="consultation" element={<VideoConsultation />} />
              <Route path="book-appointment" element={<BookAppointment />} />
              <Route path="profile" element={<Profile />} />
            </Route>

            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </HealthProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;
