import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Toaster } from 'react-hot-toast';
import Navbar from './components/layout/Navbar';
import Sidebar from './components/layout/Sidebar';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Employees from './pages/Employees';
import EmployeeForm from './pages/EmployeeForm';
import Organization from './pages/Organization';
import Profile from './pages/Profile';

const PrivateRoute: React.FC<{ children: React.ReactNode; roles?: string[] }> = ({ children, roles }) => {
  const { user, isLoading } = useAuth();
  const token = localStorage.getItem('token');
  if (isLoading) return <div className="flex justify-center items-center h-screen"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div></div>;
  if (!token || !user) return <Navigate to="/login" />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" />;
  return <>{children}</>;
};

const Layout: React.FC<{ children: React.ReactNode; darkMode: boolean; setDarkMode: (v: boolean) => void }> = ({ children, darkMode, setDarkMode }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  return (
    <div className={`min-h-screen ${darkMode ? 'dark' : ''}`}>
      <div className="bg-gray-100 dark:bg-gray-900 min-h-screen">
        <Navbar darkMode={darkMode} setDarkMode={setDarkMode} sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />
        <div className="flex">
          <Sidebar open={sidebarOpen} />
          <main className="flex-1 p-6 lg:ml-0 transition-all duration-300">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
};

const App: React.FC = () => {
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem('darkMode') === 'true');
  const handleDarkMode = (v: boolean) => { setDarkMode(v); localStorage.setItem('darkMode', v.toString()); };

  return (
    <AuthProvider>
      <Router>
        <Toaster position="top-right" toastOptions={{ style: { borderRadius: '12px' } }} />
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/*" element={
            <Layout darkMode={darkMode} setDarkMode={handleDarkMode}>
              <Routes>
                <Route path="/" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
                <Route path="/employees" element={<PrivateRoute roles={['super_admin', 'hr_manager']}><Employees /></PrivateRoute>} />
                <Route path="/employees/new" element={<PrivateRoute roles={['super_admin', 'hr_manager']}><EmployeeForm /></PrivateRoute>} />
                <Route path="/employees/:id" element={<PrivateRoute roles={['super_admin', 'hr_manager']}><EmployeeForm /></PrivateRoute>} />
                <Route path="/organization" element={<PrivateRoute><Organization /></PrivateRoute>} />
                <Route path="/profile" element={<PrivateRoute><Profile /></PrivateRoute>} />
              </Routes>
            </Layout>
          } />
        </Routes>
      </Router>
    </AuthProvider>
  );
};

export default App;
