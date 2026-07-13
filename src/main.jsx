import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { AppProvider } from './context/AppContext'
import { AuthProvider } from './context/AuthContext'

/**
 * @file main.jsx
 * @description Punto de entrada de renderizado de React en el DOM.
 * Envuelve la aplicación principal en React StrictMode, AppProvider global y AuthProvider para autenticación de Google.
 */
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AppProvider>
      <AuthProvider>
        <App />
      </AuthProvider>
    </AppProvider>
  </StrictMode>,
)

// Desactivación temporal y limpieza del Service Worker para desarrollo y pruebas locales
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.getRegistrations().then((registrations) => {
    for (const registration of registrations) {
      registration.unregister();
      console.log('[Service Worker] Removido para evitar conflictos de caché de desarrollo');
    }
  });
}

// Limpiar Cache Storage para forzar la recarga de JS y CSS modificados en desarrollo local
if (typeof window !== 'undefined' && 'caches' in window) {
  window.caches.keys().then((keys) => {
    return Promise.all(keys.map(key => window.caches.delete(key)));
  }).then(() => {
    console.log('[Cache Storage] Todas las cachés locales han sido borradas.');
  }).catch(err => console.error('[Cache Storage] Error al borrar caché:', err));
}
