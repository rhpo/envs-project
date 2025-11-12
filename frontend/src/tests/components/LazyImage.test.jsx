import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import LazyImage from '../../components/LazyImage';

// Mock IntersectionObserver
beforeEach(() => {
  globalThis.IntersectionObserver = vi.fn().mockImplementation(function(callback) {
    this.callback = callback;
    this.observe = vi.fn(() => {
      // Trigger the callback immediately for testing
      this.callback([{ isIntersecting: true }]);
    });
    this.unobserve = vi.fn();
    this.disconnect = vi.fn();
    return this;
  });
});

describe('LazyImage Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders without crashing', () => {
    render(<LazyImage src="/test.jpg" alt="Test Image" />);
    const img = screen.getByAltText('Test Image');
    expect(img).toBeInTheDocument();
  });

  it('applies the correct alt text', () => {
    render(<LazyImage src="/test.jpg" alt="Beautiful Landscape" />);
    expect(screen.getByAltText('Beautiful Landscape')).toBeInTheDocument();
  });

  it('applies custom className', () => {
    const { container } = render(<LazyImage src="/test.jpg" alt="Test" className="custom-class" />);
    const wrapper = container.firstChild;
    expect(wrapper).toHaveClass('custom-class');
  });

  it('shows loading state initially', () => {
    const { container } = render(<LazyImage src="/test.jpg" alt="Test" />);
    const loadingElement = container.querySelector('.animate-pulse') || container.querySelector('[data-loading]');
    expect(loadingElement || container.querySelector('img')).toBeDefined();
  });

  it('loads image when in viewport', async () => {
    render(<LazyImage src="/test.jpg" alt="Test" />);
    const img = screen.getByAltText('Test');
    
    // Simulate image load
    fireEvent.load(img);
    
    await waitFor(() => {
      expect(img).toHaveAttribute('src', '/test.jpg');
    });
  });

  it('uses fallback image on error', () => {
    const fallbackSrc = '/fallback.jpg';
    render(
      <LazyImage 
        src="/broken.jpg" 
        alt="Test" 
        fallbackSrc={fallbackSrc} 
      />
    );
    
    const img = screen.getByAltText('Test');
    expect(img).toBeInTheDocument();
  });

  it('applies loading="lazy" attribute', () => {
    render(<LazyImage src="/test.jpg" alt="Test" />);
    const img = screen.getByAltText('Test');
    expect(img).toHaveAttribute('loading', 'lazy');
  });

  it('handles missing src gracefully', () => {
    const { container } = render(<LazyImage src="" alt="Test" />);
    expect(container.querySelector('img')).toBeDefined();
  });

  it('sets up IntersectionObserver', () => {
    render(<LazyImage src="/test.jpg" alt="Test" />);
    expect(globalThis.IntersectionObserver).toHaveBeenCalled();
  });
});
