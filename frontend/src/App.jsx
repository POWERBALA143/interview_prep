import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import Landing from './pages/Landing';
import Dashboard from './pages/Dashboard';
import Aptitude from './pages/Aptitude';
import GDSimulator from './pages/GDSimulator';
import HRInterview from './pages/HRInterview';
import Results from './pages/Results';

// Bypass ProtectedRoute to always allow access
function ProtectedRoute({ children }) {
  return children;
}

function AppRoutes() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/aptitude" element={<Aptitude />} />
        <Route path="/gd" element={<GDSimulator />} />
        <Route path="/hr" element={<HRInterview />} />
        <Route path="/results" element={<Results />} />
        <Route path="*" element={<Navigate to="/dashboard" />} />
      </Routes>
      <Toaster
        position="top-right"
        toastOptions={{
          style: { background: '#16161f', color: '#f1f5f9', border: '1px solid rgba(255,255,255,0.1)' },
          success: { iconTheme: { primary: '#10b981', secondary: '#fff' } },
          error: { iconTheme: { primary: '#ef4444', secondary: '#fff' } }
        }}
      />
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}

