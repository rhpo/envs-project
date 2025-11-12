import { describe, it, expect } from 'vitest';
import { showSuccess, showError, showInfo, showWarning } from '../../utils/toast';

describe('toast utilities', () => {
  it('should export showSuccess function', () => {
    expect(typeof showSuccess).toBe('function');
  });

  it('should export showError function', () => {
    expect(typeof showError).toBe('function');
  });

  it('should export showInfo function', () => {
    expect(typeof showInfo).toBe('function');
  });

  it('should export showWarning function', () => {
    expect(typeof showWarning).toBe('function');
  });
});
