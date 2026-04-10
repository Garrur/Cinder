# Cinder SDK API Reference

## Installation

```bash
npm install cinder-sdk
```

## Initialization

Must be called as early as possible in your frontend code (before rendering or other scripts).

```javascript
import { init } from 'cinder-sdk';

init({
  dsn: 'https://ingest.usecinder.io/v1',
  appId: 'my-app-name',
  environment: process.env.NODE_ENV,
  release: '1.0.0', // Used for mapping source maps
  sampleRate: 1.0, // 1.0 = 100% of sessions
  sessionReplay: true, // Auto-record DOM mutations
  maskInputs: true, // Replace password/PII input with ***
  ignoreErrors: [
    /ResizeObserver loop limit exceeded/i
  ],
  beforeSend: (event) => {
    // Modify or drop events before they leave the browser
    if (event.user?.email?.includes('@internal.acme.com')) {
      return null; // drop event
    }
    return event;
  }
});
```

## Custom Tracking

### Exceptions
Captured automatically via `window.onerror` and `unhandledrejection`.

### Custom Events
```javascript
import cinder from 'cinder-sdk';

cinder.track('Checkout Clicked', { cartSize: 3, total: 150.0 });
```

### Context & Tags
```javascript
cinder.setUser({ id: 'user_123', email: 'alex@example.com' });
cinder.addTag('plan', 'enterprise');
```

## Privacy & GDPR
If a user opts out of cookies/tracking, call `cinder.optOut()`. All data collection halts, the transport queue is cleared, and session replay is flushed from IndexedDB.

```javascript
cinder.optOut();
```
