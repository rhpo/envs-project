/**
 * Service pour gérer les favoris de l'utilisateur
 * Nécessite authentification (token JWT)
 */

import { API_CONFIG } from '../utils/constants';

/**
 * Récupérer les favoris de l'utilisateur
 * @returns {Promise<Array>} Liste des destinations favorites
 */
export const getFavorites = async () => {
  const token = localStorage.getItem('token');
  
  if (!token) {
    throw new Error('Authentification requise');
  }

  const response = await fetch(`${API_CONFIG.BASE_URL}/api/favorites`, {
    headers: {
      'Authorization': `Bearer ${token}`
    }
  });

  if (!response.ok) {
    const data = await response.json();
    throw new Error(data.message || 'Erreur lors de la récupération des favoris');
  }

  const data = await response.json();
  return data.favorites || [];
};

/**
 * Ajouter une destination aux favoris
 * @param {string} destinationId - ID de la destination
 * @returns {Promise<Object>} Réponse avec liste des favoris mise à jour
 */
export const addFavorite = async (destinationId) => {
  const token = localStorage.getItem('token');
  
  if (!token) {
    throw new Error('Authentification requise');
  }

  if (!destinationId) {
    throw new Error('ID de destination requis');
  }

  const response = await fetch(`${API_CONFIG.BASE_URL}/api/favorites`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({ destinationId })
  });

  if (!response.ok) {
    const data = await response.json();
    throw new Error(data.message || 'Erreur lors de l\'ajout aux favoris');
  }

  const data = await response.json();
  return data;
};

/**
 * Retirer une destination des favoris
 * @param {string} destinationId - ID de la destination
 * @returns {Promise<Object>} Réponse avec liste des favoris mise à jour
 */
export const removeFavorite = async (destinationId) => {
  const token = localStorage.getItem('token');
  
  if (!token) {
    throw new Error('Authentification requise');
  }

  if (!destinationId) {
    throw new Error('ID de destination requis');
  }

  const response = await fetch(`${API_CONFIG.BASE_URL}/api/favorites/${destinationId}`, {
    method: 'DELETE',
    headers: {
      'Authorization': `Bearer ${token}`
    }
  });

  if (!response.ok) {
    const data = await response.json();
    throw new Error(data.message || 'Erreur lors de la suppression du favori');
  }

  const data = await response.json();
  return data;
};

/**
 * Vérifier si une destination est dans les favoris
 * @param {string} destinationId - ID de la destination
 * @param {Array} favorites - Liste des favoris
 * @returns {boolean} True si la destination est favorite
 */
export const isFavorite = (destinationId, favorites) => {
  if (!favorites || !Array.isArray(favorites)) return false;
  return favorites.some(fav => {
    const favId = fav._id || fav.id || fav;
    return String(favId) === String(destinationId);
  });
};

/**
 * Toggle favori (ajouter si pas présent, retirer si présent)
 * @param {string} destinationId - ID de la destination
 * @param {Array} favorites - Liste actuelle des favoris
 * @returns {Promise<Object>} Réponse mise à jour
 */
export const toggleFavorite = async (destinationId, favorites) => {
  if (isFavorite(destinationId, favorites)) {
    return await removeFavorite(destinationId);
  } else {
    return await addFavorite(destinationId);
  }
};
