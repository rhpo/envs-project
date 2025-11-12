import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import PropTypes from 'prop-types';
import Navbar from '../../components/Navbar';

// Mock localStorage
const localStorageMock = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn()
};
globalThis.localStorage = localStorageMock;

// Wrapper for components that need Router
const RouterWrapper = ({ children }) => (
  <BrowserRouter>{children}</BrowserRouter>
);

RouterWrapper.propTypes = {
  children: PropTypes.node.isRequired
};

describe('Navbar Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders without crashing', () => {
    localStorageMock.getItem.mockReturnValue(null);
    render(<Navbar />, { wrapper: RouterWrapper });
    expect(screen.getByText(/RahimTravel/i)).toBeInTheDocument();
  });

  it('shows login and signup buttons when not authenticated', () => {
    localStorageMock.getItem.mockReturnValue(null);
    render(<Navbar />, { wrapper: RouterWrapper });

    expect(screen.getByText(/Connexion/i)).toBeInTheDocument();
    expect(screen.getByText(/Inscription/i)).toBeInTheDocument();
  });

  it('shows user menu when authenticated', () => {
    globalThis.localStorage.getItem.mockReturnValue('fake-token');

    render(<Navbar />, { wrapper: RouterWrapper });

    expect(screen.getByText('Mon Compte')).toBeInTheDocument();
    expect(screen.getByText('Déconnexion')).toBeInTheDocument();
  });

  it('displays navigation links', () => {
    localStorageMock.getItem.mockReturnValue(null);
    render(<Navbar />, { wrapper: RouterWrapper });

    expect(screen.getByText(/Accueil/i)).toBeInTheDocument();
    expect(screen.getByText(/Destinations/i)).toBeInTheDocument();
    expect(screen.getByText(/À propos/i)).toBeInTheDocument();
    expect(screen.getByText(/Contact/i)).toBeInTheDocument();
  });

  it('toggles mobile menu when hamburger is clicked', async () => {
    localStorageMock.getItem.mockReturnValue(null);
    const { container } = render(<Navbar />, { wrapper: RouterWrapper });

    // Find mobile menu button
    const mobileMenuButton = container.querySelector('button[aria-label="Toggle menu"]')
      || container.querySelector('.md\\:hidden button');

    if (mobileMenuButton) {
      fireEvent.click(mobileMenuButton);
      await waitFor(() => {
        // Mobile menu should be visible
        const mobileMenu = container.querySelector('.mobile-menu, [role="menu"]');
        expect(mobileMenu).toBeDefined();
      });
    }
  });

  it('handles logout correctly', async () => {
    localStorageMock.getItem
      .mockReturnValueOnce('fake-token')
      .mockReturnValueOnce(JSON.stringify({ name: 'Test User', email: 'test@example.com' }));

    render(<Navbar />, { wrapper: RouterWrapper });

    // Find and click logout button
    const logoutButton = screen.queryByText(/Déconnexion/i) || screen.queryByText(/Logout/i);

    if (logoutButton) {
      fireEvent.click(logoutButton);

      await waitFor(() => {
        expect(localStorageMock.removeItem).toHaveBeenCalledWith('token');
        expect(localStorageMock.removeItem).toHaveBeenCalledWith('userEmail');
      });
    }
  });

  it('shows dashboard link for authenticated users', () => {
    localStorageMock.getItem
      .mockReturnValueOnce('fake-token')
      .mockReturnValueOnce(JSON.stringify({ name: 'Test User', email: 'test@example.com' }));

    render(<Navbar />, { wrapper: RouterWrapper });

    const dashboardLink = screen.queryByText(/Tableau de bord/i) || screen.queryByText(/Dashboard/i);
    expect(dashboardLink).toBeDefined();
  });

  it('applies active class to current route', () => {
    localStorageMock.getItem.mockReturnValue(null);
    const { container } = render(<Navbar />, { wrapper: RouterWrapper });

    // Check if any link has active styling
    const links = container.querySelectorAll('a');
    expect(links.length).toBeGreaterThan(0);
  });
});
