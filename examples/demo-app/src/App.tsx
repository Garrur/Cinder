import { useState } from 'react';

function App() {
  const [count, setCount] = useState(0);

  const triggerError = () => {
    // Deliberate error to test Cinder
    const obj: any = undefined;
    console.log(obj.missingProperty);
  };

  const triggerPromiseRejection = () => {
    Promise.reject(new Error("Simulated unhandled promise rejection"));
  };

  return (
    <div style={{ maxWidth: 600, margin: '0 auto', background: 'white', padding: 40, borderRadius: 12, boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
      <h1 style={{ marginTop: 0 }}>Cinder Demo Store</h1>
      <p>This is a simulated application to demonstrate how Cinder tracks errors and performance.</p>
      
      <div style={{ display: 'flex', gap: 12, margin: '24px 0', borderBottom: '1px solid #eee', paddingBottom: 24 }}>
        <button 
          onClick={() => setCount(c => c + 1)}
          style={{ padding: '8px 16px', background: '#333', color: 'white', border: 'none', borderRadius: 6, cursor: 'pointer' }}
        >
          Add to Cart: {count}
        </button>
      </div>

      <h2>Trigger Telemetry</h2>
      <p style={{ fontSize: 14, color: '#666' }}>Clicking these will generate exceptions caught by Cinder's SDK.</p>
      
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        <button 
          onClick={triggerError}
          style={{ padding: '12px 20px', background: '#e8622a', color: 'white', border: 'none', borderRadius: 6, cursor: 'pointer', fontWeight: 600 }}
        >
          Trigger Test Error
        </button>

        <button 
          onClick={triggerPromiseRejection}
          style={{ padding: '12px 20px', background: '#d4924a', color: 'white', border: 'none', borderRadius: 6, cursor: 'pointer', fontWeight: 600 }}
        >
          Trigger Unhandled Promise
        </button>
      </div>
    </div>
  );
}

export default App;
