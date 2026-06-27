import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

// Unregister service workers to prevent cached development code from showing up in previews
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.getRegistrations().then((registrations) => {
    let unregisteredAny = false;
    for (const registration of registrations) {
      registration.unregister();
      unregisteredAny = true;
    }
    if (unregisteredAny) {
      console.log('Stale service worker unregistered.');
      if (window.caches) {
        caches.keys().then((names) => {
          Promise.all(names.map(name => caches.delete(name))).then(() => {
            console.log('Caches cleared. Reloading page...');
            window.location.reload();
          });
        });
      }
    }
  });
}

