import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';
import { Toaster } from 'sonner';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
    <Toaster 
      position="top-center"
      toastOptions={{
        style: {
          background: '#0A0A0A',
          color: '#EDEDED',
          border: '2px solid #CCFF00',
          borderRadius: '0px',
          fontFamily: 'Space Mono, monospace',
          fontSize: '12px',
          textTransform: 'uppercase',
          letterSpacing: '0.05em',
        },
      }}
    />
  </React.StrictMode>
);