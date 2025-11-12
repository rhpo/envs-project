import { StrictMode } from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import '../index.css';
import { registerServiceWorker } from './utils/serviceWorkerRegistration';

/**
 * Valider les variables d'environnement requises
 */
const validateEnvVariables = () => {
  const apiUrl = import.meta.env.VITE_API_URL;
  const isDev = import.meta.env.DEV;

  if (!apiUrl && !isDev) {
    console.error('❌ VITE_API_URL is not configured');
    console.error('💡 Create a .env file in frontend/ with:');
    console.error('   VITE_API_URL=http://localhost:5000/api');
    throw new Error('VITE_API_URL environment variable is required in production');
  }

  if (!apiUrl && isDev) {
    console.warn('⚠️  VITE_API_URL not configured, using default: http://localhost:5000');
  }

  if (isDev) {
    // eslint-disable-next-line no-console
    console.log('✅ Environment variables validated');
    // eslint-disable-next-line no-console
    console.log(`📡 API URL: ${apiUrl || 'http://localhost:5000 (default)'}`);
  }
};

// Valider les variables d'environnement
validateEnvVariables();

// Enregistrer le Service Worker pour PWA
if (import.meta.env.PROD) {
  registerServiceWorker();
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
);
