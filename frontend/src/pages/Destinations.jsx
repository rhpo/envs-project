import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { getAllDestinations, filterDestinations } from '../services/dataService';
import { getFavorites, toggleFavorite, isFavorite } from '../services/favoritesService';
import { showError, showWarning, showSuccess } from '../utils/toast';

const Destinations = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRegion, setFilterRegion] = useState('');
  const [filteredDestinations, setFilteredDestinations] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Check authentication and load favorites
  useEffect(() => {
    const token = localStorage.getItem('token');
    setIsAuthenticated(!!token);

    if (token) {
      const loadFavorites = async () => {
        try {
          const userFavorites = await getFavorites();
          setFavorites(userFavorites);
        } catch (error) {
          if (import.meta.env.DEV) {
            // eslint-disable-next-line no-console
            console.error('Erreur chargement favoris:', error);
          }
        }
      };
      loadFavorites();
    }
  }, []);

  // Load all destinations on mount
  useEffect(() => {
    const loadDestinations = () => {
      const allDests = getAllDestinations();
      setFilteredDestinations(allDests);
    };
    loadDestinations();
  }, []);

  // Apply filters when search term or region filter changes
  useEffect(() => {
    const applyFilters = () => {
      const filtered = filterDestinations({
        searchTerm: searchTerm,
        region: filterRegion || null
      });
      setFilteredDestinations(filtered);
    };
    applyFilters();
  }, [searchTerm, filterRegion]);

  const getRegionColor = (region) => {
    if (region === "North Coast") return "bg-mediterranean text-white";
    if (region === "Sahara & South") return "bg-sahara text-white";
    return "bg-royalblue text-white";
  };

  // Handle favorite toggle
  const handleFavoriteClick = async (e, destinationId) => {
    e.preventDefault(); // Empêcher navigation Link
    e.stopPropagation();

    if (!isAuthenticated) {
      showWarning('Connectez-vous pour ajouter des favoris');
      return;
    }

    try {
      const updatedFavorites = await toggleFavorite(destinationId, favorites);
      setFavorites(updatedFavorites);
      const added = isFavorite(destinationId, updatedFavorites);
      showSuccess(added ? 'Ajouté aux favoris !' : 'Retiré des favoris');
    } catch (error) {
      showError('Erreur lors de la modification des favoris');
    }
  };

  return (
    <div className="bg-cream min-h-screen">
      <Navbar />

      <div className="container mx-auto px-4 py-12">
        <h1 className="text-5xl font-bold text-royalblue text-center mb-4">Toutes les Destinations</h1>
        <p className="text-xl text-secondary text-center mb-12">Explorez les merveilles de l&apos;Algérie</p>

        {/* Search and Filters */}
        <div className="bg-card p-6 rounded-xl shadow-lg mb-8 max-w-4xl mx-auto">
          <div className="grid md:grid-cols-2 gap-4">
            <input
              type="text"
              placeholder="Rechercher une destination..."
              className="p-3 border rounded-xl"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <select
              className="p-3 border rounded-xl"
              value={filterRegion}
              onChange={(e) => setFilterRegion(e.target.value)}
            >
              <option value="">Toutes les régions</option>
              <option value="North Coast">Côte Nord</option>
              <option value="Sahara & South">Sahara & Sud</option>
              <option value="Interior & Mountains">Intérieur & Montagnes</option>
            </select>
          </div>
        </div>

        {/* Destinations Grid */}
        <div className="grid md:grid-cols-3 lg:grid-cols-4 gap-6">
          {filteredDestinations.map(dest => (
            <Link
              key={dest.id}
              to={`/destination/${dest.id}`}
              className="bg-card rounded-xl shadow-lg overflow-hidden hover:shadow-2xl transition relative"
            >
              {/* Favorite Button */}
              {isAuthenticated && (
                <button
                  onClick={(e) => handleFavoriteClick(e, dest.id)}
                  className="absolute top-3 right-3 z-10 bg-white/90 hover:bg-white rounded-full p-2 shadow-lg transition-all hover:scale-110"
                  aria-label={isFavorite(dest.id, favorites) ? 'Retirer des favoris' : 'Ajouter aux favoris'}
                  title={isFavorite(dest.id, favorites) ? 'Retirer des favoris' : 'Ajouter aux favoris'}
                >
                  {isFavorite(dest.id, favorites) ? (
                    <span className="text-red-500 text-xl">❤️</span>
                  ) : (
                    <span className="text-gray-400 text-xl">🤍</span>
                  )}
                </button>
              )}

              <div className="h-40 overflow-hidden">
                <img
                  src={`/images/destinations/${dest.photo || dest.name.toLowerCase().replace(/\s+/g, '-') + '.jpg'}`}
                  alt={dest.name}
                  className="w-full h-full object-cover hover:scale-110 transition-transform duration-300"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = '/images/destinations/alger.jpg';
                  }}
                />
              </div>
              <div className="p-4">
                <div className={`inline-block px-3 py-1 text-xs rounded-full mb-2 ${getRegionColor(dest.region)}`}>
                  {dest.region}
                </div>
                <h3 className="text-xl font-bold text-text mb-2">{dest.name}</h3>
                <p className="text-secondary text-sm mb-3">{dest.description}</p>
                <div className="text-xs text-royalblue font-bold">
                  Meilleure saison: {dest.bestSeason}
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default Destinations;
