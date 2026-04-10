import React, { useState } from 'react';
import { TopBar } from '../components/layout/TopBar';
import { TopErrorsTable } from '../components/flat/TopErrorsTable';
import { ErrorDrawer } from '../components/glass/ErrorDrawer';
import { Filter, Search } from 'lucide-react';

const FILTERS = ['All', 'Unhandled', 'Network', 'React', 'Handled'];

export const ErrorsPage: React.FC = () => {
  const [activeFilter, setActiveFilter] = useState('All');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [activeError, setActiveError] = useState<string | null>(null);

  const openDrawer = (fingerprint: string) => {
    setActiveError(fingerprint);
    setDrawerOpen(true);
  };

  const closeDrawer = () => {
    setDrawerOpen(false);
    setActiveError(null);
  };

  return (
    <div className="flex flex-col h-screen">
      <TopBar title="Errors" subtitle="acme-frontend · production" />

      <main className="flex-1 p-6 overflow-auto flex flex-col gap-6">
        
        {/* Filters & Search */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Filter size={16} color="var(--cinder-text-3)" className="mr-2" />
            {FILTERS.map(f => (
              <button 
                key={f} 
                className={`neu-chip ${activeFilter === f ? 'active' : ''}`}
                onClick={() => setActiveFilter(f)}
              >
                {f}
              </button>
            ))}
          </div>

          <div className="relative w-64">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-cinder-text-3" />
            <input 
              type="text" 
              placeholder="Search errors..." 
              className="cinder-input pl-9"
            />
          </div>
        </div>

        {/* Errors Table */}
        <div className="flex-1 bg-transparent">
          <TopErrorsTable onSelectError={openDrawer} />
        </div>
      </main>

      <ErrorDrawer 
        isOpen={drawerOpen} 
        onClose={closeDrawer} 
        fingerprint={activeError} 
      />
    </div>
  );
};
