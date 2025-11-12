import axios from 'axios';
import { handleServiceError } from '../utils/errorHandler';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

/**
 * Service pour gérer les avis utilisateurs
 */

// Créer un nouvel avis
export const createReview = async (reviewData, token) => {
  try {
    const response = await axios.post(`${API_URL}/reviews`, reviewData, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    return response.data;
  } catch (error) {
    throw handleServiceError(error, 'Erreur lors de la création de l\'avis');
  }
};

// Obtenir les avis d'une destination
export const getDestinationReviews = async (destinationId, params = {}) => {
  try {
    const { page = 1, limit = 10, sort = '-createdAt', status = 'approved' } = params;
    const response = await axios.get(`${API_URL}/reviews/destination/${destinationId}`, {
      params: { page, limit, sort, status }
    });
    return response.data;
  } catch (error) {
    throw handleServiceError(error, 'Erreur lors de la récupération des avis');
  }
};

// Obtenir un avis par ID
export const getReview = async (reviewId) => {
  try {
    const response = await axios.get(`${API_URL}/reviews/${reviewId}`);
    return response.data;
  } catch (error) {
    throw handleServiceError(error, 'Erreur lors de la récupération de l\'avis');
  }
};

// Obtenir les avis d'un utilisateur
export const getUserReviews = async (userId, token, params = {}) => {
  try {
    const { page = 1, limit = 10 } = params;
    const response = await axios.get(`${API_URL}/reviews/user/${userId}`, {
      params: { page, limit },
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    return response.data;
  } catch (error) {
    throw handleServiceError(error, 'Erreur lors de la récupération des avis');
  }
};

// Mettre à jour un avis
export const updateReview = async (reviewId, reviewData, token) => {
  try {
    const response = await axios.put(`${API_URL}/reviews/${reviewId}`, reviewData, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    return response.data;
  } catch (error) {
    throw handleServiceError(error, 'Erreur lors de la mise à jour de l\'avis');
  }
};

// Supprimer un avis
export const deleteReview = async (reviewId, token) => {
  try {
    const response = await axios.delete(`${API_URL}/reviews/${reviewId}`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    return response.data;
  } catch (error) {
    throw handleServiceError(error, 'Erreur lors de la suppression de l\'avis');
  }
};

// Marquer un avis comme utile
export const markReviewHelpful = async (reviewId, token) => {
  try {
    const response = await axios.post(`${API_URL}/reviews/${reviewId}/helpful`, {}, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    return response.data;
  } catch (error) {
    throw handleServiceError(error, 'Erreur lors du marquage de l\'avis');
  }
};

// Retirer le marquage utile
export const unmarkReviewHelpful = async (reviewId, token) => {
  try {
    const response = await axios.delete(`${API_URL}/reviews/${reviewId}/helpful`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    return response.data;
  } catch (error) {
    throw handleServiceError(error, 'Erreur lors du retrait du marquage');
  }
};

// Modérer un avis (Admin)
export const moderateReview = async (reviewId, moderationData, token) => {
  try {
    const response = await axios.patch(`${API_URL}/reviews/${reviewId}/moderate`, moderationData, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    return response.data;
  } catch (error) {
    throw handleServiceError(error, 'Erreur lors de la modération de l\'avis');
  }
};

// Obtenir les avis en attente (Admin)
export const getPendingReviews = async (token, params = {}) => {
  try {
    const { page = 1, limit = 20 } = params;
    const response = await axios.get(`${API_URL}/reviews/admin/pending`, {
      params: { page, limit },
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    return response.data;
  } catch (error) {
    throw handleServiceError(error, 'Erreur lors de la récupération des avis en attente');
  }
};

export default {
  createReview,
  getDestinationReviews,
  getReview,
  getUserReviews,
  updateReview,
  deleteReview,
  markReviewHelpful,
  unmarkReviewHelpful,
  moderateReview,
  getPendingReviews
};
