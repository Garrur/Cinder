import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import cinder from 'cinder-sdk';
import { CinderErrorBoundary } from 'cinder-sdk/react';

// Initialize Cinder
cinder.init({
  dsn: 'http://localhost:3001/v1',
  appId: 'demo-app-1',
  environment: 'development',
  release: '1.0.0',
  sessionReplay: true
});

cinder.setUser({ email: 'test@example.com', id: 'usr_demo' });

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <CinderErrorBoundary>
      <App />
    </CinderErrorBoundary>
  </React.StrictMode>,
);
