
import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import LazyImage from '../components/LazyImage';
import ReviewsSection from '../components/ReviewsSection';
import { getDestinationById } from '../services/dataService';
import { useSEO, generateDestinationSEO } from '../hooks/useSEO';
import { getFavorites, toggleFavorite, isFavorite } from '../services/favoritesService';
import { showError, showWarning, showSuccess } from '../utils/toast';

const DestinationDetail = () => {
  const { id } = useParams();
  const [destination, setDestination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [favorites, setFavorites] = useState([]);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    const loadDestination = () => {
      setLoading(true);
      const dest = getDestinationById(parseInt(id));
      setDestination(dest);
      setLoading(false);
    };
    loadDestination();
  }, [id]);

  // Check authentication and load favorites
  useEffect(() => {
    const token = localStorage.getItem('token');
    setIsAuthenticated(!!token);

    if (token) {
      // Load user from localStorage
      const user = JSON.parse(localStorage.getItem('user') || 'null');
      setCurrentUser(user);

      const loadFavorites = async () => {
        try {
          const userFavorites = await getFavorites();
          setFavorites(userFavorites);
        } catch (error) {
          // Silently fail - user may not be logged in
        }
      };
      loadFavorites();
    }
  }, []);

  // SEO dynamique basé sur la destination
  useSEO(generateDestinationSEO(destination));

  // Handle favorite toggle
  const handleFavoriteClick = async () => {
    if (!isAuthenticated) {
      showWarning('Connectez-vous pour ajouter des favoris');
      return;
    }

    if (!destination) return;

    try {
      const updatedFavorites = await toggleFavorite(destination.id, favorites);
      setFavorites(updatedFavorites);
      const added = isFavorite(destination.id, updatedFavorites);
      showSuccess(added ? 'Ajouté aux favoris !' : 'Retiré des favoris');
    } catch (error) {
      showError('Erreur lors de la modification des favoris');
    }
  };

  if (loading) {
    return (
      <div className="bg-cream min-h-screen">
        <Navbar />
        <div className="container mx-auto px-4 py-12 text-center">
          <div className="text-2xl text-royalblue">Chargement...</div>
        </div>
        <Footer />
      </div>
    );
  }

  if (!destination) {
    return (
      <div className="bg-cream min-h-screen">
        <Navbar />
        <div className="container mx-auto px-4 py-12 text-center">
          <h1 className="text-3xl font-bold text-text mb-4">Destination non trouvée</h1>
          <Link to="/destinations" className="text-royalblue hover:text-mediterranean font-bold">
            Retour aux destinations
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="bg-cream min-h-screen">
      <Navbar />

      <div className="container mx-auto px-4 py-12">
        {/* Hero Section with Image */}
        <div className="relative">
          {/* Favorite Button */}
          {isAuthenticated && (
            <button
              onClick={handleFavoriteClick}
              className="absolute top-4 right-4 z-20 bg-white hover:bg-gray-50 rounded-full p-3 shadow-lg transition-all hover:scale-110"
              aria-label={isFavorite(destination.id, favorites) ? 'Retirer des favoris' : 'Ajouter aux favoris'}
              title={isFavorite(destination.id, favorites) ? 'Retirer des favoris' : 'Ajouter aux favoris'}
            >
              {isFavorite(destination.id, favorites) ? (
                <span className="text-2xl">❤️</span>
              ) : (
                <span className="text-2xl">🤍</span>
              )}
            </button>
          )}

          <LazyImage
            src={`/images/destinations/${destination.photo}`}
            alt={destination.name}
            className="h-96 rounded-xl shadow-lg mb-8"
            fallbackGradient="from-sahara to-oasis"
          >
            <div className="text-center text-white">
              <h1 className="text-6xl font-bold mb-4">{destination.name}</h1>
              <p className="text-2xl">{destination.region}</p>
            </div>
          </LazyImage>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="md:col-span-2 space-y-8">
            {/* About */}
            <div className="bg-card p-8 rounded-xl shadow-lg">
              <h2 className="text-3xl font-bold text-royalblue mb-4">À Propos</h2>
              <p className="text-text text-lg mb-6">{destination.description}</p>

              {/* Climate & Season Info */}
              <div className="grid md:grid-cols-3 gap-6 mb-6">
                <div className="bg-section p-4 rounded-lg">
                  <h3 className="font-bold text-text mb-2">🌍 Région</h3>
                  <p className="text-secondary">{destination.region}</p>
                </div>
                <div className="bg-section p-4 rounded-lg">
                  <h3 className="font-bold text-text mb-2">🌤️ Meilleure Saison</h3>
                  <p className="text-secondary">{destination.bestSeason}</p>
                </div>
                <div className="bg-section p-4 rounded-lg">
                  <h3 className="font-bold text-text mb-2">🌡️ Climat</h3>
                  <p className="text-secondary">Méditerranéen</p>
                </div>
              </div>

              {/* Temperature chart */}
              {destination.averageTemperatures && (
                <div className="mt-6">
                  <h3 className="font-bold text-text mb-3">Températures Moyennes (°C)</h3>
                  <div className="grid grid-cols-4 gap-3">
                    <div className="bg-section p-3 rounded text-center">
                      <div className="text-xs text-secondary mb-1">Printemps</div>
                      <div className="text-2xl font-bold text-royalblue">{destination.averageTemperatures.printemps}°</div>
                    </div>
                    <div className="bg-section p-3 rounded text-center">
                      <div className="text-xs text-secondary mb-1">Été</div>
                      <div className="text-2xl font-bold text-coral">{destination.averageTemperatures.été}°</div>
                    </div>
                    <div className="bg-section p-3 rounded text-center">
                      <div className="text-xs text-secondary mb-1">Automne</div>
                      <div className="text-2xl font-bold text-mediterranean">{destination.averageTemperatures.automne}°</div>
                    </div>
                    <div className="bg-section p-3 rounded text-center">
                      <div className="text-xs text-secondary mb-1">Hiver</div>
                      <div className="text-2xl font-bold text-text">{destination.averageTemperatures.hiver}°</div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Top Attractions */}
            <div className="bg-card p-8 rounded-xl shadow-lg">
              <h2 className="text-3xl font-bold text-royalblue mb-4">Attractions Principales</h2>
              <div className="grid md:grid-cols-2 gap-4">
                {(destination.mainAttractions || destination.attractions || []).map((attr, idx) => (
                  <div key={idx} className="flex items-start p-3 bg-section rounded-lg">
                    <span className="icon-location mr-3 mt-1" style={{ fontSize: '1.2rem', transform: 'rotate(-45deg)', flexShrink: 0 }}></span>
                    <span className="text-text">{attr}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Travel Tips */}
            <div className="bg-card p-8 rounded-xl shadow-lg">
              <h2 className="text-3xl font-bold text-royalblue mb-4">Conseils de Voyage</h2>
              <div className="space-y-4">
                <div className="flex items-start">
                  <span className="text-2xl mr-3">💼</span>
                  <div>
                    <h4 className="font-bold text-text mb-1">Que emporter</h4>
                    <p className="text-secondary">Vêtements légers en été, crème solaire, chapeau. Pour le Sahara: vêtements couvrants et lunettes de soleil.</p>
                  </div>
                </div>
                <div className="flex items-start">
                  <span className="text-2xl mr-3">🏛️</span>
                  <div>
                    <h4 className="font-bold text-text mb-1">Culture locale</h4>
                    <p className="text-secondary">Respectez les coutumes locales, habillez-vous modestement lors des visites de sites religieux.</p>
                  </div>
                </div>
                <div className="flex items-start">
                  <span className="text-2xl mr-3">🍴</span>
                  <div>
                    <h4 className="font-bold text-text mb-1">Gastronomie</h4>
                    <p className="text-secondary">Goûtez aux spécialités locales: couscous, tajine, pâtisseries orientales. L&apos;eau en bouteille est recommandée.</p>
                  </div>
                </div>
                <div className="flex items-start">
                  <span className="text-2xl mr-3">🚗</span>
                  <div>
                    <h4 className="font-bold text-text mb-1">Transport local</h4>
                    <p className="text-secondary">Taxis disponibles dans les villes. Pour les excursions, privilégiez les guides locaux agréés.</p>
                  </div>
                </div>
              </div>
            </div>

          </div>

          {/* Sidebar */}
          <div className="md:col-span-1">
            <div className="bg-card p-6 rounded-xl shadow-lg sticky top-4">
              <h3 className="text-2xl font-bold text-royalblue mb-6">Réservez Ce Voyage</h3>
              <Link
                to="/booking"
                state={{ selectedDestination: id }}
                className="block w-full bg-royalblue text-white py-4 rounded-xl hover:bg-mediterranean transition shadow-lg font-bold text-center mb-4"
              >
                Commencer la Réservation
              </Link>
              <div className="border-t pt-4 space-y-3 text-sm">
                <div>
                  <p className="text-secondary">Prix à partir de:</p>
                  <p className="text-2xl font-bold text-royalblue">15 000 DZD</p>
                  <p className="text-xs text-secondary">par personne</p>
                </div>
                <div className="border-t pt-3">
                  <p className="text-secondary mb-2">Inclus:</p>
                  <ul className="space-y-1 text-text">
                    <li>✓ Transport</li>
                    <li>✓ Hébergement</li>
                    <li>✓ Activités guidées</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <ReviewsSection destination={destination} currentUser={currentUser} />

      <Footer />
    </div>
  );
};

export default DestinationDetail;
