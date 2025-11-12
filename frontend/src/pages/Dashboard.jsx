
import { useState, useCallback, useEffect } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { Link, useNavigate } from 'react-router-dom';
import { useSEO, SEO_PAGES } from '../hooks/useSEO';
import { API_CONFIG } from '../utils/constants';
import { getFavorites, removeFavorite } from '../services/favoritesService';
import { getDestinationById } from '../services/dataService';
import { showError, showInfo, showSuccess } from '../utils/toast';

const Dashboard = () => {
  useSEO(SEO_PAGES.dashboard);
  const navigate = useNavigate();

  // Récupérer user depuis localStorage
  const [user, setUser] = useState(null);
  const [upcomingTrips, setUpcomingTrips] = useState([]);
  const [pastTrips, setPastTrips] = useState([]);
  const [downloadingRef, setDownloadingRef] = useState(null);
  // eslint-disable-next-line no-unused-vars -- favorites utilisé dans handleRemoveFavorite callback
  const [favorites, setFavorites] = useState([]);
  const [favoriteDestinations, setFavoriteDestinations] = useState([]);

  // Handlers doivent être déclarés AVANT les returns conditionnels
  const handleViewDetails = useCallback((tripId) => {
    navigate(`/booking/${tripId}`);
  }, [navigate]);

  const handleDownload = useCallback(async (booking) => {
    if (!user) {
      showError('Impossible de générer le PDF');
      return;
    }

    setDownloadingRef(booking.bookingRef);
    try {
      // Lazy load PDF generator only when needed (585kB)
      const { generateBookingPDF } = await import('../utils/pdfGenerator');
      generateBookingPDF(booking, user);
      showSuccess('PDF téléchargé avec succès !');
    } catch (error) {
      showError('Erreur lors de la génération du PDF');
    } finally {
      setTimeout(() => {
        setDownloadingRef(null);
      }, 500);
    }
  }, [user]);

  const handleReview = useCallback((tripId) => {
    showInfo(`Laisser un avis pour le voyage #${tripId} - Cette fonctionnalité sera bientôt disponible !`);
  }, []);

  const handleRebook = useCallback((destination) => {
    if (confirm(`Voulez-vous réserver à nouveau un voyage vers ${destination} ?`)) {
      window.location.href = '/booking';
    }
  }, []);

  const handleRemoveFavorite = useCallback(async (destinationId) => {
    try {
      await removeFavorite(destinationId);
      // Recharger les favoris
      const updatedFavorites = await getFavorites();
      setFavorites(updatedFavorites);
      const favDests = updatedFavorites
        .map(fav => getDestinationById(fav.destination))
        .filter(dest => dest !== null);
      setFavoriteDestinations(favDests);
      showSuccess('Favori retiré avec succès');
    } catch (error) {
      showError('Erreur lors de la suppression du favori');
    }
  }, []);

  // Charger user et bookings
  useEffect(() => {
    const loadDashboard = async () => {
      try {
        // Vérifier l'authentification
        const token = localStorage.getItem('token');
        if (!token) {
          navigate('/login', { replace: true });
          return;
        }

        // Récupérer user depuis localStorage
        const userStr = localStorage.getItem('user');
        if (userStr) {
          const userData = JSON.parse(userStr);
          setUser(userData);
        }

        // Récupérer les bookings depuis le backend
        if (token) {
          const response = await fetch(`${API_CONFIG.BASE_URL}/api/bookings`, {
            headers: {
              'Authorization': `Bearer ${token}`
            }
          });

          if (response.ok) {
            const data = await response.json();
            const bookings = data.data?.bookings || data.bookings || [];

            // Séparer upcoming et past
            const now = new Date();
            const upcoming = bookings.filter(b => {
              const tripDate = new Date(b.trip?.startDate || b.startDate);
              return tripDate >= now;
            });
            const past = bookings.filter(b => {
              const tripDate = new Date(b.trip?.startDate || b.startDate);
              return tripDate < now;
            });

            setUpcomingTrips(upcoming);
            setPastTrips(past);
          }

          // Charger les favoris
          try {
            const userFavorites = await getFavorites();
            setFavorites(userFavorites);

            // Récupérer les détails des destinations favorites
            const favDests = userFavorites
              .map(fav => getDestinationById(fav.destination))
              .filter(dest => dest !== null);
            setFavoriteDestinations(favDests);
          } catch (error) {
            // Silently fail - user may not be logged in
          }
        }
      } catch (error) {
        // Error loading dashboard data
        showError('Erreur lors du chargement du tableau de bord');
      }
    };

    loadDashboard();
  }, [navigate]);

  // Plus besoin de vérifier le token ici - PrivateRoute le fait déjà dans App.jsx

  return (
    <div className="bg-cream min-h-screen">
      <Navbar />

      <div className="container mx-auto px-4 py-12">
        {/* Welcome Banner */}
        <div className="bg-gradient-to-br from-sahara to-oasis text-white p-8 rounded-xl shadow-lg mb-8">
          <h1 className="text-3xl font-bold mb-2">
            Bonjour {user?.fullName || user?.firstName || 'Voyageur'}, prêt pour une nouvelle aventure?
          </h1>
          <p className="text-lg">Gérez vos voyages et planifiez votre prochaine escapade</p>
        </div>

        {/* Plan New Trip */}
        <div className="bg-royalblue text-white p-8 rounded-xl shadow-lg mb-8 hover:shadow-2xl transition cursor-pointer">
          <Link to="/booking" className="block">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold mb-2">Planifier un Nouveau Voyage</h2>
                <p>Explorez l&apos;Algérie et créez des souvenirs inoubliables</p>
              </div>
              <div className="text-6xl">✈️</div>
            </div>
          </Link>
        </div>

        {/* Upcoming Trips */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-royalblue mb-4">Mes Voyages à Venir</h2>
          {upcomingTrips.length > 0 ? (
            <div className="space-y-4">
              {upcomingTrips.map(trip => (
                <div key={trip.id} className="bg-card p-6 rounded-xl shadow-lg">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="text-2xl font-bold text-text">{trip.destination}</h3>
                      <p className="text-secondary">{trip.dates}</p>
                    </div>
                    <div className="bg-royalblue text-white px-4 py-2 rounded-lg font-bold">
                      {trip.bookingRef}
                    </div>
                  </div>
                  <div className="grid md:grid-cols-3 gap-4 text-sm">
                    <div>
                      <span className="font-bold text-text">Transport:</span>
                      <p className="text-secondary">{trip.transport}</p>
                    </div>
                    <div>
                      <span className="font-bold text-text">Hébergement:</span>
                      <p className="text-secondary">{trip.hotel}</p>
                    </div>
                    <div>
                      <span className="font-bold text-text">Activités:</span>
                      <p className="text-secondary">{trip.activitiesCount} activités réservées</p>
                    </div>
                  </div>
                  <div className="mt-4 flex gap-3">
                    <button
                      onClick={() => handleViewDetails(trip._id)}
                      className="bg-royalblue text-white px-4 py-2 rounded-lg hover:bg-mediterranean transition"
                    >
                      Voir Détails
                    </button>
                    <button
                      onClick={() => handleDownload(trip)}
                      disabled={downloadingRef === trip.bookingRef}
                      className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {downloadingRef === trip.bookingRef ? 'Génération...' : '📄 Télécharger PDF'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-secondary">Aucun voyage prévu pour le moment.</p>
          )}
        </div>

        {/* Favorite Destinations */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-royalblue mb-4">Mes Destinations Favorites ❤️</h2>
          {favoriteDestinations.length > 0 ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {favoriteDestinations.map(dest => (
                <div key={dest.id} className="bg-card rounded-xl shadow-lg overflow-hidden relative">
                  {/* Remove button */}
                  <button
                    onClick={() => handleRemoveFavorite(dest.id)}
                    className="absolute top-3 right-3 z-10 bg-red-500 hover:bg-red-600 text-white rounded-full p-2 shadow-lg transition-all hover:scale-110"
                    aria-label="Retirer des favoris"
                    title="Retirer des favoris"
                  >
                    <span className="text-sm">✕</span>
                  </button>

                  <Link to={`/destination/${dest.id}`}>
                    <div className="h-32 bg-gradient-to-br from-sahara to-oasis flex items-center justify-center">
                      <span className="text-white text-4xl">📍</span>
                    </div>
                    <div className="p-4">
                      <h3 className="text-lg font-bold text-text mb-1">{dest.name}</h3>
                      <p className="text-sm text-secondary mb-2">{dest.region}</p>
                      <p className="text-xs text-royalblue font-bold">
                        Meilleure saison: {dest.bestSeason}
                      </p>
                    </div>
                  </Link>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-card p-6 rounded-xl shadow-lg text-center">
              <p className="text-secondary mb-4">Aucune destination favorite pour le moment.</p>
              <Link to="/destinations" className="text-royalblue hover:text-mediterranean font-bold">
                DISCOVER les destinations →
              </Link>
            </div>
          )}
        </div>

        {/* Past Trips */}
        <div>
          <h2 className="text-3xl font-bold text-royalblue mb-4">Mes Voyages Passés</h2>
          {pastTrips.length > 0 ? (
            <div className="space-y-4">
              {pastTrips.map(trip => (
                <div key={trip.id} className="bg-card p-6 rounded-xl shadow opacity-80">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="text-xl font-bold text-text">{trip.destination}</h3>
                      <p className="text-secondary">{trip.dates}</p>
                    </div>
                    <div className="bg-section text-text px-4 py-2 rounded-lg font-bold">
                      {trip.bookingRef}
                    </div>
                  </div>
                  <div className="grid md:grid-cols-3 gap-4 text-sm">
                    <div>
                      <span className="font-bold text-text">Transport:</span>
                      <p className="text-secondary">{trip.transport}</p>
                    </div>
                    <div>
                      <span className="font-bold text-text">Hébergement:</span>
                      <p className="text-secondary">{trip.hotel}</p>
                    </div>
                    <div>
                      <span className="font-bold text-text">Activités:</span>
                      <p className="text-secondary">{trip.activitiesCount} activités</p>
                    </div>
                  </div>
                  <div className="mt-4 flex gap-3">
                    <button
                      onClick={() => handleReview(trip.id)}
                      className="bg-section text-text px-4 py-2 rounded-lg hover:bg-royalblue hover:text-white transition"
                    >
                      Laisser un Avis
                    </button>
                    <button
                      onClick={() => handleRebook(trip.destination)}
                      className="bg-section text-text px-4 py-2 rounded-lg hover:bg-mediterranean hover:text-white transition"
                    >
                      Réserver à Nouveau
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-secondary">Aucun voyage passé.</p>
          )}
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default Dashboard;
