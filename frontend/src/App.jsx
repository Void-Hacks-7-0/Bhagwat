import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext.jsx';

// Import the components
import LandingPage from './pages/Landing.jsx';
import Login from './pages/login.jsx';
import Signup from './pages/signup.jsx';
import Dashboard from './pages/dashboard.jsx';
import DashboardContent from './components/DashboardContent.jsx';
import Alzheimers from './pages/Alzheimers.jsx';
import Diabetes from './pages/Diabetes.jsx';
import Heart from './pages/Heart.jsx';

// Placeholder components (You will need to create these files)
// const Reports = () => <div className="p-8">Reports Page Content</div>;
// const Devices = () => <div className="p-8">Devices Page Content</div>;
// const Settings = () => <div className="p-8">Settings Page Content</div>;
// const AccountSettings = () => <div className="p-8">Account Settings Page Content</div>;
const Logout = () => {
  const { logout } = useAppContext();
  React.useEffect(() => {
    logout();
  }, [logout]);
  return <Navigate to="/login" />;
};


const App = () => {
  const { user } = useAppContext();

  return (
    <Router>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={user ? <Navigate to="/dashboard" /> : <Login />} />
        <Route path="/signup" element={user ? <Navigate to="/dashboard" /> : <Signup />} />
        <Route path="/logout" element={<Logout />} />

        {/* Protected Routes */}
        <Route path="/dashboard" element={user ? <Dashboard /> : <Navigate to="/login" />} />
        <Route path="/alzheimers" element={user ? <Alzheimers /> : <Navigate to="/login" />} />
        <Route path='/diabetes' element={user ? <Diabetes/> : <Navigate to="/login" />}/>
        <Route path='/heart' element={user ? <Heart/> : <Navigate to="/login" />}/>


        {/* Root path redirect */}
        <Route path="/" element={<Navigate to={user ? "/dashboard" : "/landing"} />} />
      </Routes>
    </Router>
  );
};

export default App;