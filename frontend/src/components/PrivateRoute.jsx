import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { STORAGE_KEYS } from '../utils/constants';

/**
 * PrivateRoute - Composant de protection de routes
 * 
 * Vérifie si un token JWT existe dans le localStorage.
 * Si oui, affiche le contenu de la route (Outlet).
 * Si non, redirige vers /login.
 * 
 * Utilisation dans App.jsx:
 * <Route element={<PrivateRoute />}>
 *   <Route path="/dashboard" element={<Dashboard />} />
 *   <Route path="/booking" element={<Booking />} />
 * </Route>
 */
const PrivateRoute = () => {
  const location = useLocation();
  const token = localStorage.getItem(STORAGE_KEYS.TOKEN);

  const isTokenExpired = (jwt) => {
    try {
      const parts = jwt.split('.');
      if (parts.length !== 3) return true;
      const payload = JSON.parse(atob(parts[1]));
      if (!payload.exp) return false; // pas d'exp => on laisse passer (MVP)
      const nowSec = Math.floor(Date.now() / 1000);
      return payload.exp <= nowSec;
    } catch {
      return true;
    }
  };

  // Si pas de token ou token invalide/expiré, nettoyer et rediriger
  if (!token || isTokenExpired(token)) {
    localStorage.removeItem(STORAGE_KEYS.TOKEN);
    localStorage.removeItem(STORAGE_KEYS.USER);
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  // Si token présent et valide, afficher la route demandée
  return <Outlet />;
};

export default PrivateRoute;
