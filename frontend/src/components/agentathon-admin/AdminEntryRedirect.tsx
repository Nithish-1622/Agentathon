import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAdminAuth } from './AdminAuthContext';
import { PencilLoader } from '../ui/loader-1';

export const AdminEntryRedirect: React.FC = () => {
  const { isAuthenticated, isLoading } = useAdminAuth();

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#000000]">
        <PencilLoader size={120} text="Checking authorization..." />
      </div>
    );
  }

  return <Navigate to={isAuthenticated ? '/admin/dashboard' : '/admin/login'} replace />;
};

export default AdminEntryRedirect;
