import React, { ReactElement } from 'react';
import { Navigate } from 'react-router-dom';

type AdminRouteProps = {
  children: ReactElement;
};

const AdminRoute = ({ children }: AdminRouteProps) => {
  const stored = localStorage.getItem('user');
  const user = stored ? JSON.parse(stored) : null;

  if (!user || user.role !== 'admin') {
    return <Navigate to="/" replace />;
  }

  return children;
};

export default AdminRoute;