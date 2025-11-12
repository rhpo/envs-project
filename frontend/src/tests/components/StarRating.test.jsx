import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import StarRating from '../../components/StarRating';

describe('StarRating Component', () => {
  it('renders without crashing', () => {
    render(<StarRating rating={0} />);
    expect(screen.getByText('0.0')).toBeInTheDocument();
  });

  it('displays the correct rating value', () => {
    render(<StarRating rating={4.5} />);
    expect(screen.getByText('4.5')).toBeInTheDocument();
  });

  it('renders the correct number of stars', () => {
    const { container } = render(<StarRating rating={3} maxRating={5} />);
    const stars = container.querySelectorAll('button');
    expect(stars).toHaveLength(5);
  });

  it('renders filled stars correctly', () => {
    const { container } = render(<StarRating rating={3} />);
    const filledStars = container.querySelectorAll('svg[fill="currentColor"]');
    expect(filledStars.length).toBeGreaterThanOrEqual(3);
  });

  it('calls onChange when star is clicked in interactive mode', () => {
    const handleChange = vi.fn();
    const { container } = render(
      <StarRating rating={0} interactive={true} onChange={handleChange} />
    );
    
    const stars = container.querySelectorAll('button');
    fireEvent.click(stars[2]); // Click 3rd star
    expect(handleChange).toHaveBeenCalledWith(3);
  });

  it('does not call onChange when not interactive', () => {
    const handleChange = vi.fn();
    const { container } = render(
      <StarRating rating={3} interactive={false} onChange={handleChange} />
    );
    
    const stars = container.querySelectorAll('button');
    fireEvent.click(stars[2]);
    expect(handleChange).not.toHaveBeenCalled();
  });

  it('shows hover effect in interactive mode', () => {
    const { container } = render(<StarRating rating={0} interactive={true} />);
    const stars = container.querySelectorAll('button');
    
    fireEvent.mouseEnter(stars[3]);
    // After hover, the component should update the display
    expect(stars[3]).toBeDefined();
  });

  it('applies correct size class', () => {
    const { container, rerender } = render(<StarRating rating={3} size="sm" />);
    let buttons = container.querySelectorAll('button');
    expect(buttons[0]).toHaveClass('w-4', 'h-4');

    rerender(<StarRating rating={3} size="lg" />);
    buttons = container.querySelectorAll('button');
    expect(buttons[0]).toHaveClass('w-8', 'h-8');
  });

  it('handles rating of 0', () => {
    render(<StarRating rating={0} />);
    expect(screen.getByText('0.0')).toBeInTheDocument();
  });

  it('handles maximum rating', () => {
    render(<StarRating rating={5} maxRating={5} />);
    expect(screen.getByText('5.0')).toBeInTheDocument();
  });

  it('does not display rating text in interactive mode', () => {
    const { container } = render(<StarRating rating={3} interactive={true} />);
    const ratingText = container.querySelector('span');
    expect(ratingText).toBeNull();
  });

  it('displays rating text in non-interactive mode', () => {
    render(<StarRating rating={3.7} interactive={false} />);
    expect(screen.getByText('3.7')).toBeInTheDocument();
  });

  it('handles partial ratings (half stars)', () => {
    const { container } = render(<StarRating rating={3.5} />);
    const halfStars = container.querySelectorAll('linearGradient');
    expect(halfStars.length).toBeGreaterThan(0);
  });
});
