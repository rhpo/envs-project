import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import Footer from '../../components/Footer';

describe('Footer Component', () => {
  it('should render footer correctly', () => {
    render(
      <BrowserRouter>
        <Footer />
      </BrowserRouter>
    );

    // Vérifier que le footer contient le nom du projet (h3 title)
    expect(screen.getByRole('heading', { name: /RahimTravel/i, level: 3 })).toBeInTheDocument();
  });

  it('should render social media links', () => {
    render(
      <BrowserRouter>
        <Footer />
      </BrowserRouter>
    );

    const links = screen.getAllByRole('link');
    expect(links.length).toBeGreaterThan(0);
  });
});
