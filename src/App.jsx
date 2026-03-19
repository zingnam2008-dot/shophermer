import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import HomePage from './pages/Home';
import LoginPage from './pages/Login';
import RegisterPage from './pages/Register';
import AdminLogin from './pages/AdminLogin';
import AdminDashboard from './pages/AdminDashboard';

// Admin Protected Route Component
const AdminRoute = ({ children }) => {
  const isAdmin = localStorage.getItem('shophemer_admin_auth') === 'true';
  return isAdmin ? children : <Navigate to="/admin-login" />;
};

function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen relative overflow-x-hidden bg-slate-900 text-white">
        <div className="fixed top-0 left-0 w-full h-full overflow-hidden z-[-10] pointer-events-none">
          <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-blue-500/10 rounded-full blur-[120px]"></div>
          <div className="absolute bottom-[-20%] right-[-10%] w-[40%] h-[40%] bg-purple-500/10 rounded-full blur-[100px]"></div>
        </div>

        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/admin-login" element={<AdminLogin />} />
          <Route path="/Admin" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;
