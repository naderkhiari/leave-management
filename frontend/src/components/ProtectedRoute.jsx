import React, { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import axios from '../api/axios';
import Spinner from '../pages/Spinner';

function ProtectedRoute({ children, roles }) {
  const [loading, setLoading] = useState(true);
  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const res = await axios.get('/users/me');
        const userRole = res.data.role;

        if (!roles || (Array.isArray(roles) ? roles.includes(userRole) : roles === userRole)) {
          setAuthorized(true);
        } else {
          setAuthorized(false);
        }
      } catch (err) {
        setAuthorized(false);
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, [roles]);

  if (loading) return <Spinner />;
  if (!authorized) return <Navigate to="/unauthorized" replace />;

  return children;
}

export default ProtectedRoute;
