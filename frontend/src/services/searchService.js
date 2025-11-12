/**
 * Search Service - API Aggregation (with test-mode mocks)
 * 
 * In production/dev with valid keys:
 *  - Booking.com via RapidAPI for hotels
 *  - Amadeus for flights
 * In test mode (vitest) or when keys are missing:
 *  - Return deterministic arrays sourced from mock-data
 */

// Mock datasets for test/offline mode
import destinationsData from '../../../mock-data/destinations.json';
import hotelsData from '../../../mock-data/hotels.json';
import transportData from '../../../mock-data/transport.json';
import activitiesData from '../../../mock-data/activities.json';

import { CITY_TO_IATA } from '../utils/iata';

const IS_TEST = import.meta.env.MODE === 'test';

// ===================================
// CACHE MANAGEMENT
// ===================================

const cache = new Map();
const CACHE_DURATION = 10 * 60 * 1000; // 10 minutes

const getCachedData = (key) => {
  const cached = cache.get(key);
  if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
    if (import.meta.env.DEV) {
      // eslint-disable-next-line no-console
      console.log(`[Cache HIT] ${key}`);
    }
    return cached.data;
  }
  if (import.meta.env.DEV) {
    // eslint-disable-next-line no-console
    console.log(`[Cache MISS] ${key}`);
  }
  return null;
};

const setCachedData = (key, data) => {
  cache.set(key, {
    data,
    timestamp: Date.now()
  });
};

// Helpers for mocks
const normalize = (s) => (s || '').toString().toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '');
const nameToId = (name) => {
  const n = normalize(name);
  const d = destinationsData.find(x => normalize(x.name) === n);
  return d?.id || null;
};
const iataToCity = (iata) => {
  const entry = Object.entries(CITY_TO_IATA).find(([, code]) => code === iata);
  return entry ? entry[0] : null;
};

// ===================================
// AMADEUS - TOKEN MANAGEMENT (only used in live mode)
// ===================================

let amadeusAccessToken = null;
let amadeusTokenExpiry = null;

const getAmadeusToken = async () => {
  // In tests or when missing keys, we won't call Amadeus
  if (IS_TEST || !import.meta.env.VITE_AMADEUS_KEY || !import.meta.env.VITE_AMADEUS_SECRET) {
    return null;
  }
  // Reuse token if valid
  if (amadeusAccessToken && amadeusTokenExpiry && Date.now() < amadeusTokenExpiry) {
    return amadeusAccessToken;
  }

  const response = await fetch('https://test.api.amadeus.com/v1/security/oauth2/token', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded'
    },
    body: new URLSearchParams({
      grant_type: 'client_credentials',
      client_id: import.meta.env.VITE_AMADEUS_KEY,
      client_secret: import.meta.env.VITE_AMADEUS_SECRET
    })
  });

  const data = await response.json();
  amadeusAccessToken = data.access_token;
  amadeusTokenExpiry = Date.now() + (data.expires_in * 1000);
  
  if (import.meta.env.DEV) {
    // eslint-disable-next-line no-console
    console.log('[Amadeus] New token obtained, expires in', data.expires_in, 'seconds');
  }
  return amadeusAccessToken;
};

// ===================================
// DESTINATION SEARCH (Booking.com live) or MOCK
// ===================================

/**
 * Search destination suggestions.
 * In test/offline mode: returns mock destinations with image and price fields.
 */
export const searchDestination = async (query) => {
  const cacheKey = `destination_${query}`;
  const cached = getCachedData(cacheKey);
  if (cached) return cached;

  // Mock path for tests or when RapidAPI key is missing
  if (IS_TEST || !import.meta.env.VITE_RAPIDAPI_KEY) {
    if (!query) return [];
    const q = normalize(query);
    const list = destinationsData
      .filter(d => normalize(d.name).includes(q))
      .map(d => {
        const minHotel = hotelsData.filter(h => h.destinationId === d.id).reduce((min, h) => Math.min(min, h.pricePerNight), Infinity);
        return {
          name: d.name,
          image: d.photo || '',
          price: Number.isFinite(minHotel) ? minHotel : 10000
        };
      });
    setCachedData(cacheKey, list);
    return list;
  }

  try {
    const params = new URLSearchParams({ query });
    const response = await fetch(
      `https://booking-com15.p.rapidapi.com/api/v1/hotels/searchDestination?${params}`,
      {
        method: 'GET',
        headers: {
          'x-rapidapi-key': import.meta.env.VITE_RAPIDAPI_KEY,
          'x-rapidapi-host': 'booking-com15.p.rapidapi.com'
        }
      }
    );
    if (!response.ok) throw new Error(`RapidAPI error: ${response.status}`);
    const data = await response.json();
    setCachedData(cacheKey, data);
    return data;
  } catch (error) {
    if (import.meta.env.DEV) console.error('[searchDestination] Error:', error);
    return [];
  }
};

// ===================================
// HOTELS SEARCH (Booking.com live) or MOCK
// ===================================

/**
 * In test/offline: accepts an object { destination, checkIn, checkOut, guests, maxPrice, minRating }
 * and returns an array of hotels from mock-data.
 * In live mode: original signature (dest_id, checkIn, checkOut, adults).
 */
export const searchHotels = async (...args) => {
  const isObjectParams = args.length === 1 && typeof args[0] === 'object';
  if (IS_TEST || !import.meta.env.VITE_RAPIDAPI_KEY) {
    const { destination, checkIn, checkOut, maxPrice, minRating } = isObjectParams ? args[0] : { destination: args[0], checkIn: args[1], checkOut: args[2] };
    if (!destination || !checkIn || !checkOut) return [];
    const destId = nameToId(destination) || Number(destination) || null;
    if (!destId) return [];
    let results = hotelsData.filter(h => h.destinationId === destId).map(h => ({
      id: h.id,
      name: h.name,
      pricePerNight: h.pricePerNight,
      rating: h.guestRating,
      star: h.star,
      amenities: h.amenities || [],
      location: h.location || destination
    }));
    if (maxPrice != null) results = results.filter(h => h.pricePerNight <= maxPrice);
    if (minRating != null) results = results.filter(h => h.rating >= minRating);
    return results;
  }

  // Live mode (keep existing signature)
  const [destinationId, checkIn, checkOut, adults = 2] = args;
  const cacheKey = `hotels_${destinationId}_${checkIn}_${checkOut}_${adults}`;
  const cached = getCachedData(cacheKey);
  if (cached) return cached;
  try {
    const params = new URLSearchParams({
      dest_id: destinationId,
      search_type: 'CITY',
      arrival_date: checkIn,
      departure_date: checkOut,
      adults: adults.toString(),
      room_qty: '1',
      page_number: '1',
      units: 'metric',
      temperature_unit: 'c',
      languagecode: 'fr',
      currency_code: 'EUR'
    });
    const response = await fetch(`https://booking-com15.p.rapidapi.com/api/v1/hotels/searchHotels?${params}`,{ method:'GET', headers:{ 'x-rapidapi-key': import.meta.env.VITE_RAPIDAPI_KEY, 'x-rapidapi-host': 'booking-com15.p.rapidapi.com' } });
    if (!response.ok) throw new Error(`RapidAPI error: ${response.status}`);
    const data = await response.json();
    setCachedData(cacheKey, data);
    return data;
  } catch (error) {
    if (import.meta.env.DEV) console.error('[searchHotels] Error:', error);
    return [];
  }
};

// ===================================
// FLIGHTS SEARCH (Amadeus live) or MOCK
// ===================================

/**
 * In test/offline: accepts { origin, destination, departureDate, returnDate, passengers, maxPrice, airline }
 * and returns array of flights mapped from mock transport flights.
 * In live mode: original signature (origin, destination, departureDate, returnDate, adults).
 */
export const searchFlights = async (...args) => {
  const isObjectParams = args.length === 1 && typeof args[0] === 'object';
  if (IS_TEST || !import.meta.env.VITE_AMADEUS_KEY || !import.meta.env.VITE_AMADEUS_SECRET) {
    const { origin, destination, departureDate, returnDate, passengers = 1, maxPrice, airline } = isObjectParams ? args[0] : { origin: args[0], destination: args[1], departureDate: args[2], returnDate: args[3], passengers: args[4] };
    void passengers; void returnDate;
    if (!origin || !destination || !departureDate) return [];
    const fromCity = iataToCity(origin) || origin;
    const toCity = iataToCity(destination) || destination;
    const matchRoute = (r) => {
      const R = normalize(r).replace(/\s+/g, '');
      const cityPair1 = normalize(`${fromCity}-${toCity}`).replace(/\s+/g, '');
      const cityPair2 = normalize(`${fromCity}→${toCity}`).replace(/\s+/g, '');
      return R.includes(cityPair1) || R.includes(cityPair2);
    };
    let flights = transportData
      .filter(t => t.type === 'Avion' && t.route && matchRoute(t.route))
      .map(t => ({
        airline: t.company,
        price: t.price,
        departureTime: t.departureTime,
        arrivalTime: t.arrivalTime,
        duration: t.duration,
      }));
    if (typeof maxPrice === 'number') flights = flights.filter(f => f.price <= maxPrice);
    if (airline) flights = flights.filter(f => f.airline === airline);
    return flights;
  }

  // Live mode (keep existing signature)
  const [origin, destination, departureDate, returnDate = null, adults = 1] = args;
  const cacheKey = `flights_${origin}_${destination}_${departureDate}_${returnDate}_${adults}`;
  const cached = getCachedData(cacheKey);
  if (cached) return cached;
  try {
    const token = await getAmadeusToken();
    const params = new URLSearchParams({ originLocationCode: origin, destinationLocationCode: destination, departureDate, adults: adults.toString(), currencyCode: 'DZD', max: '50' });
    if (returnDate) params.append('returnDate', returnDate);
    const response = await fetch(`https://test.api.amadeus.com/v2/shopping/flight-offers?${params}`, { method:'GET', headers:{ 'Authorization': `Bearer ${token}` } });
    if (!response.ok) throw new Error(`Amadeus error: ${response.status}`);
    const data = await response.json();
    setCachedData(cacheKey, data);
    return data;
  } catch (error) {
    if (import.meta.env.DEV) console.error('[searchFlights] Error:', error);
    return [];
  }
};

// ===================================
// ACTIVITIES SEARCH (mock in tests)
// ===================================
export const searchActivities = async (destination, opts = {}) => {
  const cacheKey = `activities_${destination}_${JSON.stringify(opts)}`;
  const cached = getCachedData(cacheKey);
  if (cached) return cached;

  if (IS_TEST || !import.meta.env.VITE_RAPIDAPI_KEY) {
    if (!destination) return [];
    const destId = nameToId(destination) || Number(destination) || null;
    if (!destId) return [];
    const { category, minPrice, maxPrice, maxDuration } = opts || {};
    let results = activitiesData.filter(a => a.destinationId === destId).map(a => ({
      id: a.id,
      name: a.name,
      category: a.category,
      price: a.price,
      duration: a.duration
    }));
    if (category) results = results.filter(a => a.category === category);
    if (minPrice != null) results = results.filter(a => a.price >= minPrice);
    if (maxPrice != null) results = results.filter(a => a.price <= maxPrice);
    if (maxDuration != null) results = results.filter(a => parseInt(a.duration) <= maxDuration);
    setCachedData(cacheKey, results);
    return results;
  }

  // If live mode was needed here, add RapidAPI integration. For now, return [] in prod when disabled
  return [];
};

// ===================================
// COMBINED SEARCH
// ===================================
export const searchFlightsAndHotels = async ({ origin, destination, destinationId, departureDate, returnDate, checkIn, checkOut, adults = 2 }) => {
  try {
    const [flights, hotels] = await Promise.all([
      searchFlights({ origin, destination, departureDate, returnDate, passengers: adults }),
      searchHotels({ destination: destinationId || destination, checkIn, checkOut, guests: adults })
    ]);
    return { flights, hotels };
  } catch (error) {
    if (import.meta.env.DEV) console.error('[searchFlightsAndHotels] Error:', error);
    return { flights: [], hotels: [] };
  }
};

// ===================================
// POPULAR & TRENDING (mocks)
// ===================================
export const getPopularDestinations = async (limit = 10) => {
  const results = destinationsData.map(d => {
    const hotelCount = hotelsData.filter(h => h.destinationId === d.id).length;
    return { name: d.name, popularity: hotelCount * 10 + d.id };
  }).sort((a, b) => b.popularity - a.popularity).slice(0, limit);
  return results;
};

export const getTrendingDestinations = async (limit = 5) => {
  const results = destinationsData.slice(0, limit).map((d, i) => ({
    name: d.name,
    trend: i % 2 === 0 ? `+${10 + i}%` : 5 + i
  }));
  return results;
};

// ===================================
// UTILITIES
// ===================================
export const clearCache = () => {
  cache.clear();
  if (import.meta.env.DEV) {
    // eslint-disable-next-line no-console
    console.log('[Cache] Cleared');
  }
};

export const getCacheStats = () => {
  return { size: cache.size, keys: Array.from(cache.keys()) };
};


