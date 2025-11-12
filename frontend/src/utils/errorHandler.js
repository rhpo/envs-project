/**
 * Error Handling Utilities
 * 
 * Standardized error handling for all service layers
 * Provides consistent error messages and structure
 */

/**
 * Standard error structure
 * @typedef {Object} ServiceError
 * @property {string} message - User-friendly error message
 * @property {string} [code] - Error code for programmatic handling
 * @property {*} [details] - Additional error details
 * @property {number} [status] - HTTP status code
 */

/**
 * Error codes for common scenarios
 */
export const ERROR_CODES = {
  NETWORK_ERROR: 'NETWORK_ERROR',
  UNAUTHORIZED: 'UNAUTHORIZED',
  FORBIDDEN: 'FORBIDDEN',
  NOT_FOUND: 'NOT_FOUND',
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  SERVER_ERROR: 'SERVER_ERROR',
  UNKNOWN_ERROR: 'UNKNOWN_ERROR'
};

/**
 * Handle API errors with standardized format
 * 
 * @param {Error} error - Original error object from axios/fetch
 * @param {string} defaultMessage - Default message if none provided
 * @returns {ServiceError} Standardized error object
 */
export const handleServiceError = (error, defaultMessage = 'Une erreur est survenue') => {
  // Axios error with response
  if (error.response) {
    const { status, data } = error.response;
    
    return {
      message: data?.message || data?.error || defaultMessage,
      code: getErrorCode(status),
      details: data?.details || data?.errors,
      status
    };
  }
  
  // Axios error without response (network error)
  if (error.request) {
    return {
      message: 'Erreur de connexion au serveur',
      code: ERROR_CODES.NETWORK_ERROR,
      details: error.message,
      status: 0
    };
  }
  
  // Other errors (validation, etc.)
  return {
    message: error.message || defaultMessage,
    code: ERROR_CODES.UNKNOWN_ERROR,
    details: error,
    status: 0
  };
};

/**
 * Get error code from HTTP status
 * 
 * @param {number} status - HTTP status code
 * @returns {string} Error code
 */
const getErrorCode = (status) => {
  switch (status) {
    case 400:
      return ERROR_CODES.VALIDATION_ERROR;
    case 401:
      return ERROR_CODES.UNAUTHORIZED;
    case 403:
      return ERROR_CODES.FORBIDDEN;
    case 404:
      return ERROR_CODES.NOT_FOUND;
    case 500:
    case 502:
    case 503:
    case 504:
      return ERROR_CODES.SERVER_ERROR;
    default:
      return ERROR_CODES.UNKNOWN_ERROR;
  }
};

/**
 * Create a custom service error
 * 
 * @param {string} message - Error message
 * @param {string} code - Error code
 * @param {*} [details] - Additional details
 * @returns {ServiceError} Error object
 */
export const createServiceError = (message, code = ERROR_CODES.UNKNOWN_ERROR, details = null) => {
  return { message, code, details, status: 0 };
};

/**
 * Check if error is a specific type
 * 
 * @param {ServiceError} error - Error object
 * @param {string} code - Error code to check
 * @returns {boolean} True if error matches code
 */
export const isErrorType = (error, code) => {
  return error?.code === code;
};

/**
 * Check if error is authentication related
 * 
 * @param {ServiceError} error - Error object
 * @returns {boolean} True if auth error
 */
export const isAuthError = (error) => {
  return isErrorType(error, ERROR_CODES.UNAUTHORIZED) || 
         isErrorType(error, ERROR_CODES.FORBIDDEN);
};

/**
 * Get user-friendly error message
 * 
 * @param {ServiceError} error - Error object
 * @returns {string} User-friendly message
 */
export const getErrorMessage = (error) => {
  if (!error) return 'Une erreur est survenue';
  
  // If it's already a ServiceError
  if (error.message) return error.message;
  
  // If it's a raw error object
  if (error.response?.data?.message) return error.response.data.message;
  if (error.message) return error.message;
  
  return 'Une erreur est survenue';
};

/**
 * Wrapper for async service calls with error handling
 * 
 * @param {Function} serviceCall - Async function to call
 * @param {string} defaultMessage - Default error message
 * @returns {Promise<*>} Result or throws ServiceError
 * 
 * @example
 * const data = await withErrorHandling(
 *   () => axios.get('/api/data'),
 *   'Failed to fetch data'
 * );
 */
export const withErrorHandling = async (serviceCall, defaultMessage) => {
  try {
    const response = await serviceCall();
    return response.data || response;
  } catch (error) {
    throw handleServiceError(error, defaultMessage);
  }
};
