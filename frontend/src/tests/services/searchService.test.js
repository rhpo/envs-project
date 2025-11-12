/**
 * Tests for searchService
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import * as searchService from '../../services/searchService';

// Mock axios
vi.mock('axios');

describe('searchService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('searchDestination', () => {
    it('should return mock destinations when query is provided', async () => {
      const query = 'algiers';
      const results = await searchService.searchDestination(query);

      expect(Array.isArray(results)).toBe(true);
      expect(results.length).toBeGreaterThan(0);
      expect(results[0]).toHaveProperty('name');
      expect(results[0]).toHaveProperty('price');
      expect(results[0]).toHaveProperty('image');
    });

    it('should return empty array when query is empty', async () => {
      const results = await searchService.searchDestination('');

      expect(Array.isArray(results)).toBe(true);
      expect(results.length).toBe(0);
    });

    it('should filter results case-insensitively', async () => {
      const results1 = await searchService.searchDestination('ALGIERS');
      const results2 = await searchService.searchDestination('algiers');

      expect(results1).toEqual(results2);
    });
  });

  describe('searchHotels', () => {
    it('should return mock hotels when destination is provided', async () => {
      const destination = 'Alger';
      const checkIn = '2025-12-01';
      const checkOut = '2025-12-05';

      const results = await searchService.searchHotels({
        destination,
        checkIn,
        checkOut,
        guests: 2
      });

      expect(Array.isArray(results)).toBe(true);
      expect(results.length).toBeGreaterThan(0);
      expect(results[0]).toHaveProperty('name');
      expect(results[0]).toHaveProperty('pricePerNight');
      expect(results[0]).toHaveProperty('rating');
    });

    it('should return empty array when destination is missing', async () => {
      const results = await searchService.searchHotels({
        destination: '',
        checkIn: '2025-12-01',
        checkOut: '2025-12-05'
      });

      expect(Array.isArray(results)).toBe(true);
      expect(results.length).toBe(0);
    });

    it('should filter hotels by price range', async () => {
      const results = await searchService.searchHotels({
        destination: 'Alger',
        checkIn: '2025-12-01',
        checkOut: '2025-12-05',
        maxPrice: 5000
      });

      const allWithinBudget = results.every(hotel => hotel.pricePerNight <= 5000);
      expect(allWithinBudget).toBe(true);
    });

    it('should filter hotels by minimum rating', async () => {
      const results = await searchService.searchHotels({
        destination: 'Alger',
        checkIn: '2025-12-01',
        checkOut: '2025-12-05',
        minRating: 4.0
      });

      const allMeetRating = results.every(hotel => hotel.rating >= 4.0);
      expect(allMeetRating).toBe(true);
    });
  });

  describe('searchFlights', () => {
    it('should return mock flights when origin and destination are provided', async () => {
      const results = await searchService.searchFlights({
        origin: 'ALG',
        destination: 'ORN',
        departureDate: '2025-12-01',
        returnDate: '2025-12-05',
        passengers: 1
      });

      expect(Array.isArray(results)).toBe(true);
      expect(results.length).toBeGreaterThan(0);
      expect(results[0]).toHaveProperty('airline');
      expect(results[0]).toHaveProperty('price');
      expect(results[0]).toHaveProperty('departureTime');
      expect(results[0]).toHaveProperty('arrivalTime');
    });

    it('should return empty array when required fields are missing', async () => {
      const results = await searchService.searchFlights({
        origin: '',
        destination: '',
        departureDate: '2025-12-01'
      });

      expect(Array.isArray(results)).toBe(true);
      expect(results.length).toBe(0);
    });

    it('should include both one-way and round-trip flights', async () => {
      const roundTrip = await searchService.searchFlights({
        origin: 'ALG',
        destination: 'ORN',
        departureDate: '2025-12-01',
        returnDate: '2025-12-05',
        passengers: 1
      });

      const oneWay = await searchService.searchFlights({
        origin: 'ALG',
        destination: 'ORN',
        departureDate: '2025-12-01',
        passengers: 1
      });

      expect(roundTrip.length).toBeGreaterThan(0);
      expect(oneWay.length).toBeGreaterThan(0);
    });

    it('should filter flights by max price', async () => {
      const results = await searchService.searchFlights({
        origin: 'ALG',
        destination: 'ORN',
        departureDate: '2025-12-01',
        passengers: 1,
        maxPrice: 10000
      });

      const allWithinBudget = results.every(flight => flight.price <= 10000);
      expect(allWithinBudget).toBe(true);
    });

    it('should filter flights by airline', async () => {
      const results = await searchService.searchFlights({
        origin: 'ALG',
        destination: 'ORN',
        departureDate: '2025-12-01',
        passengers: 1,
        airline: 'Air Algérie'
      });

      const allMatchAirline = results.every(flight => flight.airline === 'Air Algérie');
      expect(allMatchAirline).toBe(true);
    });
  });

  describe('searchActivities', () => {
    it('should return mock activities when destination is provided', async () => {
      const results = await searchService.searchActivities('Alger');

      expect(Array.isArray(results)).toBe(true);
      expect(results.length).toBeGreaterThan(0);
      expect(results[0]).toHaveProperty('name');
      expect(results[0]).toHaveProperty('category');
      expect(results[0]).toHaveProperty('price');
    });

    it('should return empty array when destination is empty', async () => {
      const results = await searchService.searchActivities('');

      expect(Array.isArray(results)).toBe(true);
      expect(results.length).toBe(0);
    });

    it('should filter activities by category', async () => {
      const results = await searchService.searchActivities('Alger', { category: 'Culture' });

      const allMatchCategory = results.every(activity => activity.category === 'Culture');
      expect(allMatchCategory).toBe(true);
    });

    it('should filter activities by price range', async () => {
      const results = await searchService.searchActivities('Alger', { 
        minPrice: 1000, 
        maxPrice: 5000 
      });

      const allWithinRange = results.every(
        activity => activity.price >= 1000 && activity.price <= 5000
      );
      expect(allWithinRange).toBe(true);
    });

    it('should filter activities by duration', async () => {
      const results = await searchService.searchActivities('Alger', { 
        maxDuration: 4 
      });

      const allWithinDuration = results.every(activity => {
        const hours = parseInt(activity.duration);
        return hours <= 4;
      });
      expect(allWithinDuration).toBe(true);
    });
  });

  describe('getPopularDestinations', () => {
    it('should return array of popular destinations', async () => {
      const results = await searchService.getPopularDestinations();

      expect(Array.isArray(results)).toBe(true);
      expect(results.length).toBeGreaterThan(0);
      expect(results[0]).toHaveProperty('name');
      expect(results[0]).toHaveProperty('popularity');
    });

    it('should limit results when limit parameter is provided', async () => {
      const results = await searchService.getPopularDestinations(5);

      expect(results.length).toBeLessThanOrEqual(5);
    });

    it('should return destinations sorted by popularity', async () => {
      const results = await searchService.getPopularDestinations();

      for (let i = 0; i < results.length - 1; i++) {
        expect(results[i].popularity).toBeGreaterThanOrEqual(results[i + 1].popularity);
      }
    });
  });

  describe('getTrendingDestinations', () => {
    it('should return array of trending destinations', async () => {
      const results = await searchService.getTrendingDestinations();

      expect(Array.isArray(results)).toBe(true);
      expect(results.length).toBeGreaterThan(0);
      expect(results[0]).toHaveProperty('name');
      expect(results[0]).toHaveProperty('trend');
    });

    it('should limit results when limit parameter is provided', async () => {
      const results = await searchService.getTrendingDestinations(3);

      expect(results.length).toBeLessThanOrEqual(3);
    });

    it('should include trend percentage or indicator', async () => {
      const results = await searchService.getTrendingDestinations();

      results.forEach(destination => {
        expect(destination).toHaveProperty('trend');
        expect(typeof destination.trend === 'string' || typeof destination.trend === 'number').toBe(true);
      });
    });
  });

  describe('Error handling', () => {
    it('should handle network errors gracefully in searchDestination', async () => {
      // This tests the fallback to mock data when API fails
      const results = await searchService.searchDestination('test');

      expect(Array.isArray(results)).toBe(true);
    });

    it('should handle invalid date formats in searchHotels', async () => {
      const results = await searchService.searchHotels({
        destination: 'Alger',
        checkIn: 'invalid-date',
        checkOut: 'invalid-date'
      });

      expect(Array.isArray(results)).toBe(true);
    });

    it('should handle invalid IATA codes in searchFlights', async () => {
      const results = await searchService.searchFlights({
        origin: 'INVALID',
        destination: 'INVALID',
        departureDate: '2025-12-01',
        passengers: 1
      });

      expect(Array.isArray(results)).toBe(true);
    });
  });
});
