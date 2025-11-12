// Data Service - Centralized data loading from mock-data
// This service provides a single source of truth for all application data

import destinationsData from '../../../mock-data/destinations.json';
import hotelsData from '../../../mock-data/hotels.json';
import transportData from '../../../mock-data/transport.json';
import activitiesData from '../../../mock-data/activities.json';
import reviewsData from '../../../mock-data/reviews.json';

// ==================== DESTINATIONS ====================

/**
 * Get all destinations
 * @returns {Array} Array of destination objects
 */
export const getAllDestinations = () => {
  return destinationsData;
};

/**
export const getDestinationById = async (id) => {
  const destinations = await getAllDestinations();
  return destinations.find(dest => dest.id === id);
};

 * Get a single destination by ID
 * @param {number} id - Destination ID
 * @returns {Object|null} Destination object or null if not found
 */
export const getDestinationById = (id) => {
  return destinationsData.find(dest => dest.id === parseInt(id)) || null;
};

/**
 * Filter destinations by region
 * @param {string} region - Region name
 * @returns {Array} Filtered destinations
 */
export const getDestinationsByRegion = (region) => {
  if (!region) return destinationsData;
  return destinationsData.filter(dest => dest.region === region);
};

/**
 * Search destinations by name or description
 * @param {string} searchTerm - Search term
 * @returns {Array} Matching destinations
 */
export const searchDestinations = (searchTerm) => {
  if (!searchTerm) return destinationsData;
  const term = searchTerm.toLowerCase();
  return destinationsData.filter(dest =>
    dest.name.toLowerCase().includes(term) ||
    dest.description.toLowerCase().includes(term)
  );
};

/**
 * Filter destinations with advanced filters
 * @param {Object} filters - Filter object with searchTerm, region, season, etc.
 * @returns {Array} Filtered destinations
 */
export const filterDestinations = (filters = {}) => {
  let results = destinationsData;

  if (filters.searchTerm) {
    const term = filters.searchTerm.toLowerCase();
    results = results.filter(dest =>
      dest.name.toLowerCase().includes(term) ||
      dest.description.toLowerCase().includes(term)
    );
  }

  if (filters.region) {
    results = results.filter(dest => dest.region === filters.region);
  }

  if (filters.season) {
    results = results.filter(dest =>
      dest.bestSeason.toLowerCase().includes(filters.season.toLowerCase())
    );
  }

  return results;
};

// ==================== HOTELS ====================

/**
 * Get all hotels
 * @returns {Array} Array of hotel objects
 */
export const getAllHotels = () => {
  // Tag mock hotels as DZD-priced
  return hotelsData.map(h => ({ ...h, currency: h.currency || 'DZD' }));
};

/**
 * Get hotels for a specific destination
 * @param {number} destinationId - Destination ID
 * @returns {Array} Hotels for the destination
 */
export const getHotelsByDestination = (destinationId) => {
  const base = getAllHotels();
  if (!destinationId) return base;
  return base.filter(hotel => hotel.destinationId === parseInt(destinationId));
};

/**
 * Filter hotels with advanced filters
 * @param {Object} filters - Filter object
 * @returns {Array} Filtered hotels
 */
export const filterHotels = (filters = {}) => {
  // Allow filtering a provided list (e.g., remote hotels from Booking.com)
  let results = Array.isArray(filters.sourceHotels) && filters.sourceHotels.length > 0
    ? [...filters.sourceHotels]
    : getAllHotels();

  // Only apply destinationId filter when we are using the built-in dataset
  if (!filters.sourceHotels && filters.destinationId) {
    results = results.filter(hotel => hotel.destinationId === parseInt(filters.destinationId));
  }

  if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
    results = results.filter(hotel => {
      const price = hotel.pricePerNight;
      const minOk = filters.minPrice === undefined || price >= filters.minPrice;
      const maxOk = filters.maxPrice === undefined || price <= filters.maxPrice;
      return minOk && maxOk;
    });
  }

  if (filters.minStars) {
    results = results.filter(hotel => hotel.star >= filters.minStars);
  }

  if (filters.amenities && filters.amenities.length > 0) {
    results = results.filter(hotel =>
      filters.amenities.every(amenity => hotel.amenities.includes(amenity))
    );
  }

  // Sort results
  if (filters.sortBy === 'price-asc') {
    results.sort((a, b) => a.pricePerNight - b.pricePerNight);
  } else if (filters.sortBy === 'price-desc') {
    results.sort((a, b) => b.pricePerNight - a.pricePerNight);
  } else if (filters.sortBy === 'rating') {
    results.sort((a, b) => b.guestRating - a.guestRating);
  }

  return results;
};

// ==================== TRANSPORT ====================

/**
 * Get all transport options
 * @returns {Array} Array of transport objects
 */
export const getAllTransport = () => {
  // Tag mock transport as DZD-priced
  return transportData.map(t => ({ ...t, currency: t.currency || 'DZD' }));
};

/**
 * Filter transport options
 * @param {Object} filters - Filter object
 * @returns {Array} Filtered transport
 */
export const filterTransport = (filters = {}) => {
  // Allow filtering a precomputed list (e.g., flights merged with mocks)
  let results = Array.isArray(filters.sourceTransport) && filters.sourceTransport.length > 0
    ? [...filters.sourceTransport]
    : getAllTransport();

  if (filters.type) {
    results = results.filter(t => t.type === filters.type);
  }

  if (filters.maxPrice) {
    results = results.filter(t => (t.price || t.dailyRate || 0) <= filters.maxPrice);
  }

  if (filters.route) {
    const routeLower = filters.route.toLowerCase();
    results = results.filter(t =>
      t.route && t.route.toLowerCase().includes(routeLower)
    );
  }

  // Sort results
  if (filters.sortBy === 'price-asc') {
    results.sort((a, b) => (a.price || a.dailyRate || 0) - (b.price || b.dailyRate || 0));
  } else if (filters.sortBy === 'price-desc') {
    results.sort((a, b) => (b.price || b.dailyRate || 0) - (a.price || a.dailyRate || 0));
  } else if (filters.sortBy === 'duration') {
    results.sort((a, b) => {
      const getDuration = (t) => {
        if (!t.duration) return 999;
        const match = t.duration.match(/(\d+)h/);
        return match ? parseInt(match[1]) : 999;
      };
      return getDuration(a) - getDuration(b);
    });
  }

  return results;
};

// ==================== ACTIVITIES ====================

/**
 * Get all activities
 * @returns {Array} Array of activity objects
 */
export const getAllActivities = () => {
  // Tag mock activities as DZD-priced
  return activitiesData.map(a => ({ ...a, currency: a.currency || 'DZD' }));
};

/**
 * Get activities for a specific destination
 * @param {number} destinationId - Destination ID
 * @returns {Array} Activities for the destination
 */
export const getActivitiesByDestination = (destinationId) => {
  if (!destinationId) return getAllActivities();
  return getAllActivities().filter(activity => activity.destinationId === parseInt(destinationId));
};

/**
 * Filter activities
 * @param {Object} filters - Filter object
 * @returns {Array} Filtered activities
 */
export const filterActivities = (filters = {}) => {
  // Allow filtering a provided list (e.g., already narrowed by destination)
  let results = Array.isArray(filters.sourceActivities) && filters.sourceActivities.length > 0
    ? [...filters.sourceActivities]
    : getAllActivities();

  if (filters.destinationId) {
    results = results.filter(activity => activity.destinationId === parseInt(filters.destinationId));
  }

  if (filters.category) {
    results = results.filter(activity => activity.category === filters.category);
  }

  if (filters.difficulty) {
    results = results.filter(activity => activity.difficulty === filters.difficulty);
  }

  if (filters.maxPrice) {
    results = results.filter(activity => activity.price <= filters.maxPrice);
  }

  // Sort results
  if (filters.sortBy === 'price-asc') {
    results.sort((a, b) => a.price - b.price);
  } else if (filters.sortBy === 'price-desc') {
    results.sort((a, b) => b.price - a.price);
  } else if (filters.sortBy === 'popularity') {
    // Could be based on booking count in future
    results.sort((a, b) => b.groupSize - a.groupSize);
  }

  return results;
};

/**
 * Get unique activity categories
 * @returns {Array} Array of category names
 */
export const getActivityCategories = () => {
  const categories = [...new Set(activitiesData.map(a => a.category))];
  return categories.sort();
};

// ==================== REVIEWS ====================

/**
 * Get all reviews
 * @returns {Array} Array of review objects
 */
export const getAllReviews = () => {
  return reviewsData;
};

/**
 * Get reviews for a specific destination
 * @param {number} destinationId - Destination ID
 * @returns {Array} Reviews for the destination
 */
export const getReviewsByDestination = (destinationId) => {
  return reviewsData.filter(review => review.destinationId === parseInt(destinationId));
};

/**
 * Get reviews for a specific hotel
 * @param {number} hotelId - Hotel ID
 * @returns {Array} Reviews for the hotel
 */
export const getReviewsByHotel = (hotelId) => {
  return reviewsData.filter(review => review.hotelId === parseInt(hotelId));
};

// ==================== UTILITY FUNCTIONS ====================

/**
 * Get featured destinations (for homepage)
 * @param {number} count - Number of destinations to return
 * @returns {Array} Featured destinations
 */
export const getFeaturedDestinations = (count = 6) => {
  // Return a mix of destinations from different regions
  const coastal = destinationsData.filter(d => d.region === 'North Coast').slice(0, 2);
  const sahara = destinationsData.filter(d => d.region === 'Sahara & South').slice(0, 2);
  const interior = destinationsData.filter(d => d.region === 'Interior & Mountains').slice(0, 2);

  return [...interior, ...sahara, ...coastal,].slice(0, count);
};

/**
 * Get popular destinations based on some criteria
 * @param {number} count - Number of destinations to return
 * @returns {Array} Popular destinations
 */
export const getPopularDestinations = (count = 6) => {
  // For now, return first N destinations
  // In future, could be based on booking count, reviews, etc.
  return destinationsData.slice(0, count);
};

/**
 * Calculate total trip cost
 * @param {Object} bookingData - Booking data object
 * @returns {Object} Cost breakdown
 */
export const calculateTripCost = (bookingData) => {
  const { transport, hotel, activities = [] } = bookingData;

  const transportCost = transport?.price || transport?.dailyRate || 0;
  const hotelCost = hotel?.totalPrice || (hotel?.pricePerNight * (hotel?.nights || 1)) || 0;
  const activitiesCost = activities.reduce((sum, a) => sum + (a.price || 0), 0);

  const subtotal = transportCost + hotelCost + activitiesCost;
  const tax = Math.round(subtotal * 0.05); // 5% tax
  const total = subtotal + tax;

  return {
    transport: transportCost,
    hotel: hotelCost,
    activities: activitiesCost,
    subtotal,
    tax,
    total
  };
};

// Export default object with all functions
export default {
  // Destinations
  getAllDestinations,
  getDestinationById,
  getDestinationsByRegion,
  searchDestinations,
  filterDestinations,
  getFeaturedDestinations,
  getPopularDestinations,

  // Hotels
  getAllHotels,
  getHotelsByDestination,
  filterHotels,

  // Transport
  getAllTransport,
  filterTransport,

  // Activities
  getAllActivities,
  getActivitiesByDestination,
  filterActivities,
  getActivityCategories,

  // Reviews
  getAllReviews,
  getReviewsByDestination,
  getReviewsByHotel,

  // Utility
  calculateTripCost
};
