import { describe, it, expect } from 'vitest';
import { getAllDestinations, getDestinationById, filterDestinations } from '../../services/dataService';

describe('dataService', () => {
  describe('getAllDestinations', () => {
    it('should return an array of destinations', () => {
      const destinations = getAllDestinations();
      expect(Array.isArray(destinations)).toBe(true);
      expect(destinations.length).toBeGreaterThan(0);
    });

    it('should return destinations with required properties', () => {
      const destinations = getAllDestinations();
      const firstDest = destinations[0];
      
      expect(firstDest).toHaveProperty('id');
      expect(firstDest).toHaveProperty('name');
      expect(firstDest).toHaveProperty('region');
      expect(firstDest).toHaveProperty('description');
      expect(firstDest).toHaveProperty('photo');
    });
  });

  describe('getDestinationById', () => {
    it('should return correct destination by id', () => {
      const destination = getDestinationById(1);
      expect(destination).toBeTruthy();
      expect(destination.id).toBe(1);
    });

    it('should return null for invalid id', () => {
      const destination = getDestinationById(9999);
      expect(destination).toBeNull();
    });
  });

  describe('filterDestinations', () => {
    it('should filter by search term', () => {
      const filtered = filterDestinations({ searchTerm: 'Alger' });
      expect(filtered.length).toBeGreaterThan(0);
      expect(filtered[0].name).toContain('Alger');
    });

    it('should filter by region', () => {
      const filtered = filterDestinations({ region: 'North Coast' });
      expect(filtered.length).toBeGreaterThan(0);
      filtered.forEach(dest => {
        expect(dest.region).toBe('North Coast');
      });
    });

    it('should return all destinations when no filter applied', () => {
      const filtered = filterDestinations({});
      const all = getAllDestinations();
      expect(filtered.length).toBe(all.length);
    });

    it('should return empty array when no match found', () => {
      const filtered = filterDestinations({ searchTerm: 'NonExistentCity' });
      expect(filtered.length).toBe(0);
    });
  });
});
