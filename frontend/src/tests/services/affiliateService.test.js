/**
 * Tests for affiliateService
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import * as affiliateService from '../../services/affiliateService';

describe('affiliateService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('generateBookingLink', () => {
    it('should generate Booking.com affiliate link', () => {
      const destination = 'Alger';
      const checkIn = '2025-12-01';
      const checkOut = '2025-12-05';

      const link = affiliateService.generateBookingLink(destination, checkIn, checkOut);

      expect(link).toContain('booking.com');
      expect(link).toContain('Alger');
      expect(link).toContain('checkin=2025-12-01');
      expect(link).toContain('checkout=2025-12-05');
    });

    it('should encode destination name for URL', () => {
      const destination = 'Constantine & Tlemcen';
      const checkIn = '2025-12-01';
      const checkOut = '2025-12-05';

      const link = affiliateService.generateBookingLink(destination, checkIn, checkOut);

      expect(link).toContain(encodeURIComponent(destination));
    });

    it('should include affiliate ID if available', () => {
      const destination = 'Alger';
      const checkIn = '2025-12-01';
      const checkOut = '2025-12-05';
      const affiliateId = 'test-affiliate-123';

      const link = affiliateService.generateBookingLink(
        destination, 
        checkIn, 
        checkOut,
        { affiliateId }
      );

      expect(link).toContain(affiliateId);
    });

    it('should handle missing dates', () => {
      const destination = 'Alger';

      const link = affiliateService.generateBookingLink(destination);

      expect(link).toContain('booking.com');
      expect(link).toContain(destination);
    });
  });

  describe('generateFlightLink', () => {
    it('should generate flight affiliate link', () => {
      const origin = 'ALG';
      const destination = 'ORN';
      const departureDate = '2025-12-01';

      const link = affiliateService.generateFlightLink(origin, destination, departureDate);

      expect(typeof link).toBe('string');
      expect(link.length).toBeGreaterThan(0);
      expect(link).toContain(origin);
      expect(link).toContain(destination);
    });

    it('should include return date for round-trip', () => {
      const origin = 'ALG';
      const destination = 'ORN';
      const departureDate = '2025-12-01';
      const returnDate = '2025-12-05';

      const link = affiliateService.generateFlightLink(
        origin, 
        destination, 
        departureDate, 
        returnDate
      );

      expect(link).toContain(returnDate);
    });

    it('should handle one-way flights', () => {
      const origin = 'ALG';
      const destination = 'ORN';
      const departureDate = '2025-12-01';

      const link = affiliateService.generateFlightLink(origin, destination, departureDate);

      expect(link).toBeTruthy();
      expect(link).not.toContain('return');
    });

    it('should encode IATA codes properly', () => {
      const origin = 'ALG';
      const destination = 'CDG';
      const departureDate = '2025-12-01';

      const link = affiliateService.generateFlightLink(origin, destination, departureDate);

      expect(link).toContain('ALG');
      expect(link).toContain('CDG');
    });
  });

  describe('generateCarRentalLink', () => {
    it('should generate car rental affiliate link', () => {
      const location = 'Alger';
      const pickupDate = '2025-12-01';
      const returnDate = '2025-12-05';

      const link = affiliateService.generateCarRentalLink(location, pickupDate, returnDate);

      expect(typeof link).toBe('string');
      expect(link).toContain(location);
    });

    it('should handle location encoding', () => {
      const location = 'Alger, Algérie';
      const pickupDate = '2025-12-01';
      const returnDate = '2025-12-05';

      const link = affiliateService.generateCarRentalLink(location, pickupDate, returnDate);

      expect(link).toBeTruthy();
    });

    it('should include pickup and return dates', () => {
      const location = 'Alger';
      const pickupDate = '2025-12-01';
      const returnDate = '2025-12-05';

      const link = affiliateService.generateCarRentalLink(location, pickupDate, returnDate);

      expect(link).toContain('2025-12-01');
      expect(link).toContain('2025-12-05');
    });
  });

  describe('trackAffiliateClick', () => {
    it('should track affiliate click with all parameters', () => {
      const clickData = {
        provider: 'booking.com',
        destination: 'Alger',
        userId: 'user123'
      };

      const result = affiliateService.trackAffiliateClick(clickData);

      expect(result).toBeDefined();
      expect(result.provider).toBe('booking.com');
      expect(result.destination).toBe('Alger');
    });

    it('should handle tracking without user ID', () => {
      const clickData = {
        provider: 'booking.com',
        destination: 'Alger'
      };

      const result = affiliateService.trackAffiliateClick(clickData);

      expect(result).toBeDefined();
      expect(result.provider).toBe('booking.com');
    });

    it('should include timestamp in tracking data', () => {
      const clickData = {
        provider: 'booking.com',
        destination: 'Alger'
      };

      const result = affiliateService.trackAffiliateClick(clickData);

      expect(result).toHaveProperty('timestamp');
      expect(typeof result.timestamp).toBe('number');
    });

    it('should store tracking data in localStorage', () => {
      const clickData = {
        provider: 'booking.com',
        destination: 'Alger'
      };

      affiliateService.trackAffiliateClick(clickData);

      const stored = localStorage.getItem('affiliateClicks');
      expect(stored).toBeTruthy();
    });
  });

  describe('getAffiliateStats', () => {
    beforeEach(() => {
      localStorage.clear();
    });

    it('should return empty stats when no clicks tracked', () => {
      const stats = affiliateService.getAffiliateStats();

      expect(stats).toBeDefined();
      expect(stats.totalClicks).toBe(0);
    });

    it('should return accurate stats after tracking clicks', () => {
      // Track some clicks
      affiliateService.trackAffiliateClick({ provider: 'booking.com', destination: 'Alger' });
      affiliateService.trackAffiliateClick({ provider: 'booking.com', destination: 'Oran' });
      affiliateService.trackAffiliateClick({ provider: 'skyscanner', destination: 'Alger' });

      const stats = affiliateService.getAffiliateStats();

      expect(stats.totalClicks).toBe(3);
      expect(stats.byProvider).toBeDefined();
    });

    it('should group stats by provider', () => {
      affiliateService.trackAffiliateClick({ provider: 'booking.com', destination: 'Alger' });
      affiliateService.trackAffiliateClick({ provider: 'booking.com', destination: 'Oran' });
      affiliateService.trackAffiliateClick({ provider: 'skyscanner', destination: 'Alger' });

      const stats = affiliateService.getAffiliateStats();

      expect(stats.byProvider['booking.com']).toBe(2);
      expect(stats.byProvider['skyscanner']).toBe(1);
    });

    it('should group stats by destination', () => {
      affiliateService.trackAffiliateClick({ provider: 'booking.com', destination: 'Alger' });
      affiliateService.trackAffiliateClick({ provider: 'skyscanner', destination: 'Alger' });
      affiliateService.trackAffiliateClick({ provider: 'booking.com', destination: 'Oran' });

      const stats = affiliateService.getAffiliateStats();

      expect(stats.byDestination['Alger']).toBe(2);
      expect(stats.byDestination['Oran']).toBe(1);
    });
  });

  describe('clearAffiliateData', () => {
    it('should clear all affiliate tracking data', () => {
      // Add some data
      affiliateService.trackAffiliateClick({ provider: 'booking.com', destination: 'Alger' });
      
      // Clear it
      affiliateService.clearAffiliateData();

      const stats = affiliateService.getAffiliateStats();
      expect(stats.totalClicks).toBe(0);
    });

    it('should remove data from localStorage', () => {
      affiliateService.trackAffiliateClick({ provider: 'booking.com', destination: 'Alger' });
      affiliateService.clearAffiliateData();

      const stored = localStorage.getItem('affiliateClicks');
      expect(stored).toBeNull();
    });
  });

  describe('getCommissionRate', () => {
    it('should return commission rate for booking.com', () => {
      const rate = affiliateService.getCommissionRate('booking.com');

      expect(typeof rate).toBe('number');
      expect(rate).toBeGreaterThan(0);
      expect(rate).toBeLessThanOrEqual(100);
    });

    it('should return commission rate for different providers', () => {
      const bookingRate = affiliateService.getCommissionRate('booking.com');
      const flightRate = affiliateService.getCommissionRate('skyscanner');

      expect(bookingRate).toBeDefined();
      expect(flightRate).toBeDefined();
    });

    it('should return default rate for unknown provider', () => {
      const rate = affiliateService.getCommissionRate('unknown-provider');

      expect(typeof rate).toBe('number');
      expect(rate).toBeGreaterThanOrEqual(0);
    });
  });

  describe('calculateEstimatedEarnings', () => {
    it('should calculate earnings based on booking value', () => {
      const bookingValue = 10000;
      const provider = 'booking.com';

      const earnings = affiliateService.calculateEstimatedEarnings(bookingValue, provider);

      expect(typeof earnings).toBe('number');
      expect(earnings).toBeGreaterThan(0);
      expect(earnings).toBeLessThan(bookingValue);
    });

    it('should return 0 for invalid booking value', () => {
      const earnings1 = affiliateService.calculateEstimatedEarnings(0, 'booking.com');
      const earnings2 = affiliateService.calculateEstimatedEarnings(-100, 'booking.com');

      expect(earnings1).toBe(0);
      expect(earnings2).toBe(0);
    });

    it('should apply correct commission rate', () => {
      const bookingValue = 10000;
      const provider = 'booking.com';
      const rate = affiliateService.getCommissionRate(provider);

      const earnings = affiliateService.calculateEstimatedEarnings(bookingValue, provider);
      const expected = (bookingValue * rate) / 100;

      expect(earnings).toBeCloseTo(expected, 2);
    });
  });
});
