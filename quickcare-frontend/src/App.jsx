
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate} from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './Login.jsx';
import Register from './Register.jsx';
import HomePage from './Home.jsx';
import AdminPanel from './AdminPanel.jsx';
import DoctorAppointments from './DoctorAppointments.jsx';
import MyAppointments from './MyAppointments.jsx';
import PrescriptionRequests from './PrescriptionRequests.jsx';
import Prescriptions from './Prescriptions.jsx';
import ScheduleAppointment from './ScheduleAppointment.jsx';
import About from './About.jsx';
import Navbar from './Navbar.jsx'; 



const PrivateRoute = ({ children, allowedRoles }) => {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return <div>Loading user data...</div>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }
  
  let isAuthorized = false;
  if (allowedRoles.includes(user.role)) {
    isAuthorized = true;
  }
  if (allowedRoles.includes('general_medicine_doctor')) {
    if (user.role === 'doctor' && user.specialization === 'General Medicine') {
        isAuthorized = true;
    } else if (allowedRoles.includes('admin') && user.role === 'admin') {
        isAuthorized = true;
    } else {
        isAuthorized = false;
    }
  }
  if (!isAuthorized) {
    return <Navigate to="/" replace />;
  }

  return children;
};


function App() {
  return (
    <Router>
      <AuthProvider>
        <Navbar /> 
        <div className="App">
          <Routes>
            {/* Javne rute */}
            <Route path="/" element={<HomePage />} />
            <Route path="/about" element={<About />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            
            {/* ZAŠTIĆENE RUTNE */}
            <Route path="/schedule" element={<PrivateRoute allowedRoles={['patient']}><ScheduleAppointment /></PrivateRoute>} />
            <Route path="/my-appointments" element={<PrivateRoute allowedRoles={['patient']}><MyAppointments /></PrivateRoute>} />
            <Route path="/prescriptions" element={<PrivateRoute allowedRoles={['patient']}><Prescriptions /></PrivateRoute>} />
            <Route path="/doctor-appointments" element={<PrivateRoute allowedRoles={['doctor']}><DoctorAppointments /></PrivateRoute>} />
            <Route path="/requests" element={<PrivateRoute allowedRoles={['doctor', 'admin', 'general_medicine_doctor']}><PrescriptionRequests /></PrivateRoute>} />
            <Route path="/admin" element={<PrivateRoute allowedRoles={['admin']}><AdminPanel /></PrivateRoute>} />
    
            {/* Fallback ruta */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </AuthProvider>
    </Router>
  );
}

export default App;