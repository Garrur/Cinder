import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Sidebar } from './components/layout/Sidebar';
import { OverviewPage } from './pages/OverviewPage';
import { ErrorsPage } from './pages/ErrorsPage';
import { ReplayPage } from './pages/ReplayPage';
import { PerformancePage } from './pages/PerformancePage';
import { SettingsPage } from './pages/SettingsPage';

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <div className="flex h-screen bg-cinder-bg text-cinder-text-1">
        <Sidebar />
        <div className="flex-1 ml-16 h-full flex flex-col">
          <Routes>
            <Route path="/" element={<OverviewPage />} />
            <Route path="/errors" element={<ErrorsPage />} />
            <Route path="/replay" element={<ReplayPage />} />
            <Route path="/performance" element={<PerformancePage />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Routes>
        </div>
      </div>
    </BrowserRouter>
  );
};
