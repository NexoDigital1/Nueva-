import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import {NexoVirtualStoreApp} from './components/virtual-store/NexoVirtualStoreApp.tsx';
import './index.css';

if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
  navigator.serviceWorker
    .getRegistrations()
    .then((registrations) => {
      for (const reg of registrations) {
        if (reg.active?.scriptURL?.includes('dev-sw.js')) {
          void reg.unregister();
        }
      }
    })
    .catch(() => {
      // Ignorar errores de serviceWorker en contextos restringidos
    });
}

function resolveVirtualStoreId(): string | null {
  if (typeof window === 'undefined') return null;
  const params = new URLSearchParams(window.location.search);
  const fromQuery = params.get('tienda')?.trim().toLowerCase();
  if (fromQuery && /^[a-z0-9][a-z0-9-]{1,48}$/.test(fromQuery)) {
    return fromQuery;
  }
  const match = window.location.pathname.match(/^\/tienda\/([a-z0-9][a-z0-9-]{1,48})\/?$/i);
  if (match?.[1]) {
    return match[1].toLowerCase();
  }
  return null;
}

const activeVirtualStoreId = resolveVirtualStoreId();
if (activeVirtualStoreId && typeof document !== 'undefined') {
  document.documentElement.classList.remove('amoled-theme');
}

createRoot(document.getElementById('root')!).render(
  activeVirtualStoreId ? (
    <NexoVirtualStoreApp storeId={activeVirtualStoreId} />
  ) : (
    <App />
  )
);
