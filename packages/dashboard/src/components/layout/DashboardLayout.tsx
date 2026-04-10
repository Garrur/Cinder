import React from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';

export const DashboardLayout: React.FC = () => {
  return (
    <div className="flex h-screen bg-cinder-bg text-cinder-text-1 overflow-hidden">
      <Sidebar />
      <div className="flex-1 ml-16 h-full flex flex-col overflow-x-hidden overflow-y-auto">
        <Outlet />
      </div>
    </div>
  );
};
