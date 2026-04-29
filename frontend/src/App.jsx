import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Services from './pages/Services';
import Booking from './pages/Booking';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import Register from './pages/Register';
import ProtectedRoute from './components/ProtectedRoute';
import Breadcrumbs from './components/Breadcrumbs';
import AddService from './pages/AddService';
import EditService from './pages/EditService';
import Landing from './pages/Landing';

function App() {
  return (
    <Router>
      <AuthProvider>
        <Navbar />
        <div className="container mt-4 mb-5">
          <Breadcrumbs />
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/services" element={<Home />} />
            <Route path="/services/:id" element={<Booking />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            
            {/* Protected Routes */}
            <Route 
              path="/dashboard" 
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/services/new" 
              element={
                <ProtectedRoute>
                  <AddService />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/services/:id/edit" 
              element={
                <ProtectedRoute>
                  <EditService />
                </ProtectedRoute>
              } 
            />
          </Routes>
        </div>
      </AuthProvider>
    </Router>
  );
}

export default App;
