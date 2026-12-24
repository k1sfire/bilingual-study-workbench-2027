import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

// Register PWA Service Worker (skip inside native Capacitor WebView where assets are bundled locally)
const isNativeCapacitor =
  typeof window !== 'undefined' && Boolean(window.Capacitor?.isNativePlatform?.());

if ('serviceWorker' in navigator && !isNativeCapacitor) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch((err) => {
      console.warn('[PWA] Service Worker registration skipped:', err);
    });
  });
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
