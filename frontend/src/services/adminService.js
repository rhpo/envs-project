import axios from 'axios';
import { handleServiceError } from '../utils/errorHandler';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

/**
 * Service pour les opérations admin
 */

// ===== STATISTIQUES =====

export const getAdminStats = async (token) => {
  try {
    const response = await axios.get(`${API_URL}/admin/stats`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    return response.data;
  } catch (error) {
    throw handleServiceError(error, 'Erreur lors de la récupération des statistiques');
  }
};

// ===== GESTION DES MESSAGES =====

export const getAllMessages = async (token, params = {}) => {
  try {
    const { page = 1, limit = 20, status, subject, search } = params;
    const response = await axios.get(`${API_URL}/admin/messages`, {
      params: { page, limit, status, subject, search },
      headers: { 'Authorization': `Bearer ${token}` }
    });
    return response.data;
  } catch (error) {
    throw handleServiceError(error, 'Erreur lors de la récupération des messages');
  }
};

export const updateMessageStatus = async (messageId, statusData, token) => {
  try {
    const response = await axios.patch(
      `${API_URL}/admin/messages/${messageId}/status`,
      statusData,
      { headers: { 'Authorization': `Bearer ${token}` } }
    );
    return response.data;
  } catch (error) {
    throw handleServiceError(error, 'Erreur lors de la mise à jour du statut');
  }
};

export const replyToMessage = async (messageId, responseMessage, token) => {
  try {
    const response = await axios.post(
      `${API_URL}/admin/messages/${messageId}/reply`,
      { responseMessage },
      { headers: { 'Authorization': `Bearer ${token}` } }
    );
    return response.data;
  } catch (error) {
    throw handleServiceError(error, 'Erreur lors de l\'envoi de la réponse');
  }
};

export const deleteMessage = async (messageId, token) => {
  try {
    const response = await axios.delete(`${API_URL}/admin/messages/${messageId}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    return response.data;
  } catch (error) {
    throw handleServiceError(error, 'Erreur lors de la suppression du message');
  }
};

// ===== GESTION DES RÉSERVATIONS =====

export const getAllBookings = async (token, params = {}) => {
  try {
    const { page = 1, limit = 20, status, destination, startDate, endDate } = params;
    const response = await axios.get(`${API_URL}/admin/bookings`, {
      params: { page, limit, status, destination, startDate, endDate },
      headers: { 'Authorization': `Bearer ${token}` }
    });
    return response.data;
  } catch (error) {
    throw handleServiceError(error, 'Erreur lors de la récupération des réservations');
  }
};

export const updateBookingStatus = async (bookingId, status, token) => {
  try {
    const response = await axios.patch(
      `${API_URL}/admin/bookings/${bookingId}/status`,
      { status },
      { headers: { 'Authorization': `Bearer ${token}` } }
    );
    return response.data;
  } catch (error) {
    throw handleServiceError(error, 'Erreur lors de la mise à jour du statut');
  }
};

// ===== GESTION DES UTILISATEURS =====

export const getAllUsers = async (token, params = {}) => {
  try {
    const { page = 1, limit = 20, role, isActive, search } = params;
    const response = await axios.get(`${API_URL}/admin/users`, {
      params: { page, limit, role, isActive, search },
      headers: { 'Authorization': `Bearer ${token}` }
    });
    return response.data;
  } catch (error) {
    throw handleServiceError(error, 'Erreur lors de la récupération des utilisateurs');
  }
};

export const updateUserRole = async (userId, role, token) => {
  try {
    const response = await axios.patch(
      `${API_URL}/admin/users/${userId}/role`,
      { role },
      { headers: { 'Authorization': `Bearer ${token}` } }
    );
    return response.data;
  } catch (error) {
    throw handleServiceError(error, 'Erreur lors de la mise à jour du rôle');
  }
};

export const toggleUserActive = async (userId, isActive, token) => {
  try {
    const response = await axios.patch(
      `${API_URL}/admin/users/${userId}/active`,
      { isActive },
      { headers: { 'Authorization': `Bearer ${token}` } }
    );
    return response.data;
  } catch (error) {
    throw handleServiceError(error, 'Erreur lors de la modification du statut');
  }
};

export default {
  getAdminStats,
  getAllMessages,
  updateMessageStatus,
  replyToMessage,
  deleteMessage,
  getAllBookings,
  updateBookingStatus,
  getAllUsers,
  updateUserRole,
  toggleUserActive
};
