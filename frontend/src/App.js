import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Register from './pages/Register';
import Verify from './pages/Verify';
import DashboardA from "./pages/DashboardManager/Dashboard";
import Login from "./pages/login";
import CreateEmployee from './pages/CreateEmployee';
import ProtectedRoute from './components/ProtectedRoute';
import Logout from './pages/Logout';
import Messages from './pages/Messages';
import SendMessage from './pages/SendMessage';
import RequestLeave from './pages/RequestLeave';
import DashboardE from './pages/DashboardE';
import { AuthContext } from './Context/AuthContext';
import { Navigate } from 'react-router-dom';
import CreateNonWorkingDay from './pages/CreateNonWorkingDay';
import NonWorkingDays from './pages/NonWorkingDays';
import Home from './pages/Home';

function App() {
  const { isLoggedIn } = React.useContext(AuthContext);
  return (
    <div className="App">
      <Routes>
        <Route path="/" 
          element={
            !isLoggedIn ? (
              <Home />
            ) : (
              <Navigate to="/dashboardE" />
            )
          } 
        />
        <Route path="/Signup" 
          element={
            !isLoggedIn ? (
            <Register />
            ) : (
              <Navigate to="/" />
            )
          } 
        />
        <Route path="/verify" 
          element={
            !isLoggedIn ? (
            <Verify />
            ) : (
              <Navigate to="/" />
            )
          } 
        />
        <Route path="/Signin" 
          element={
            !isLoggedIn ? ( 
            <Login />
            ) : (
              <Navigate to="/" />
            )
          } 
        />
        <Route path="/Logout" 
          element={
            !isLoggedIn ? (
              <Navigate to="/" />
            ) : (
            <Logout />
            )
          } 
        />
        <Route path="/Notifications" 
          element={
            <ProtectedRoute roles={["employee", "manager"]}>
              <Messages />
            </ProtectedRoute>
          } 
        />
        <Route path="/SendMessage"
          element={
            <ProtectedRoute roles={["employee", "manager"]}>
              <SendMessage />
            </ProtectedRoute>
          }
        />
        <Route path="/CreateNonWorkingDay"
          element={
            <ProtectedRoute roles="manager">
              <CreateNonWorkingDay />
            </ProtectedRoute>
          }
        />
        <Route path="/NonWorkingDays"
          element={
            <ProtectedRoute roles={["manager", "employee"]}>
              <NonWorkingDays />
            </ProtectedRoute>
          }
        />
        <Route path="/RequestLeave"
         element={
            <ProtectedRoute roles="employee">
              <RequestLeave />
            </ProtectedRoute>
         } 
         />
        <Route path="/CreateEmployee"
          element={
            <ProtectedRoute roles="manager">
              <CreateEmployee />
            </ProtectedRoute>
          }
        />
        <Route path="/dashboardA" 
          element={
            <ProtectedRoute roles="manager">
              <DashboardA />
            </ProtectedRoute>
          }
        />
        <Route path="/dashboardE" 
          element={
            <ProtectedRoute roles="employee">
              <DashboardE />
            </ProtectedRoute>
          }
        />
        <Route path="/unauthorized" element={<h2>Unauthorized Access</h2>} />
        <Route path="*" element={<h2>Page Not Found</h2>} />
      </Routes>
    </div>
  );
}

export default App;
