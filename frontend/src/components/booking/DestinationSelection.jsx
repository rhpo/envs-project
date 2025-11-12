import { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import { getAllDestinations, filterDestinations } from '../../services/dataService';
import LazyImage from '../LazyImage';
import { searchDestination as searchBookingDestination } from '../../services/searchService';

const DestinationSelection = ({ onNext, trip }) => {
  const [selectedDestination, setSelectedDestination] = useState(null);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRegion, setFilterRegion] = useState('');
  const [sortBy, setSortBy] = useState('name'); // name, season, or region
  const [filteredDestinations, setFilteredDestinations] = useState([]);
  // API suggestions (Booking.com via RapidAPI)
  const [suggestions, setSuggestions] = useState([]);
  const [loadingSuggest, setLoadingSuggest] = useState(false);
  const [suggestError, setSuggestError] = useState('');
  const [apiQuery, setApiQuery] = useState('');

  // Load destinations on mount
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
      let filtered = filterDestinations({
        searchTerm: searchTerm,
        region: filterRegion || null
      });

      // Apply sorting
      if (sortBy === 'name') {
        filtered = [...filtered].sort((a, b) => a.name.localeCompare(b.name));
      } else if (sortBy === 'region') {
        filtered = [...filtered].sort((a, b) => a.region.localeCompare(b.region));
      }

      setFilteredDestinations(filtered);
    };
    applyFilters();
  }, [searchTerm, filterRegion, sortBy]);

  // Debounced API search for destination dest_id
  useEffect(() => {
    // Only trigger API search for short city names (user intent) and when user typed something
    if (!apiQuery || apiQuery.trim().length < 2) {
      setSuggestions([]);
      setSuggestError('');
      return;
    }
    const handle = setTimeout(async () => {
      try {
        setLoadingSuggest(true);
        setSuggestError('');
        const res = await searchBookingDestination(apiQuery.trim());
        const items =
          (Array.isArray(res?.data) && res.data) ||
          (Array.isArray(res?.result) && res.result) ||
          (Array.isArray(res?.destinations) && res.destinations) ||
          [];
        // Normalize minimal shape
        const norm = items.map((it, idx) => ({
          id: it.dest_id || it.id || `sugg-${idx}`,
          dest_id: String(it.dest_id || it.id || ''),
          name: it.city || it.name || it.label || it.query || it.region || 'Destination',
          country: it.country || it.country_name || it.countryCode || '',
          label:
            it.label ||
            [it.city || it.name, it.region, it.country || it.country_name]
              .filter(Boolean)
              .join(', ')
        }));
        setSuggestions(norm);
      } catch (e) {
        setSuggestError('Erreur de recherche de destination');
        setSuggestions([]);
      } finally {
        setLoadingSuggest(false);
      }
    }, 400);
    return () => clearTimeout(handle);
  }, [apiQuery]);

  const handleSelect = (dest) => {
    setSelectedDestination(dest);
    // Clear any previous error on selection change
    setError('');
    // If trip origin provided, warn when same city selected
    if (trip?.origin && dest?.name && trip.origin.trim().toLowerCase() === dest.name.trim().toLowerCase()) {
      setError("La destination ne peut pas être identique à la ville de départ.");
    }
  };

  const handleSuggestionSelect = (s) => {
    // Build a minimal destination object with dest_id to feed hotels step
    const minimal = {
      id: selectedDestination?.id || null,
      name: s.name,
      region: selectedDestination?.region || '—',
      description: selectedDestination?.description || 'Destination sélectionnée via Booking.com',
      bestSeason: selectedDestination?.bestSeason || '—',
      dest_id: s.dest_id,
      country: s.country,
      source: 'booking-com'
    };
    setSelectedDestination(minimal);
    // also reflect in local filters to help user see grid narrowed if applicable
    setSearchTerm(s.name);
  };

  const handleContinue = () => {
    if (!selectedDestination) return;
    if (trip?.origin && selectedDestination?.name && trip.origin.trim().toLowerCase() === selectedDestination.name.trim().toLowerCase()) {
      setError("La destination ne peut pas être identique à la ville de départ.");
      return;
    }
    onNext({ destination: selectedDestination });
  };

  const getRegionColor = (region) => {
    if (region === "North Coast") return "bg-mediterranean text-white";
    if (region === "Sahara & South") return "bg-sahara text-white";
    return "bg-royalblue text-white";
  };

  return (
    <div>
      <h2 className="text-3xl font-bold text-royalblue mb-6">Choisissez Votre Destination</h2>
      {(!selectedDestination || error) && (
        <div className="mb-6 p-4 rounded-xl border border-amber/40 bg-amber/10 text-amber" role="status" aria-live="polite">
          {error ? error : 'Sélectionnez une destination pour continuer.'}
        </div>
      )}

      {/* API Search (Booking.com via RapidAPI) */}
      <div className="bg-card p-6 rounded-xl shadow-lg mb-6">
        <label className="block text-sm font-bold text-text mb-2">Recherche en direct (Booking.com)</label>
        <div className="grid md:grid-cols-3 gap-4 items-start">
          <input
            type="text"
            placeholder="Tapez une ville (ex: Alger, Oran, Béjaïa)"
            className="p-3 border rounded-xl"
            value={apiQuery}
            onChange={(e) => setApiQuery(e.target.value)}
          />
          <div className="md:col-span-2">
            {loadingSuggest && <div className="text-secondary text-sm">Recherche…</div>}
            {suggestError && <div className="text-coral text-sm">{suggestError}</div>}
            {!loadingSuggest && suggestions.length > 0 && (
              <ul className="divide-y divide-section rounded-xl border border-section overflow-hidden">
                {suggestions.slice(0, 6).map((s) => (
                  <li key={s.id} className="p-3 hover:bg-section cursor-pointer" onClick={() => handleSuggestionSelect(s)}>
                    <div className="font-bold text-text">{s.label || s.name}</div>
                    <div className="text-xs text-secondary">dest_id: {s.dest_id}</div>
                  </li>
                ))}
              </ul>
            )}
            {!loadingSuggest && apiQuery && suggestions.length === 0 && !suggestError && (
              <div className="text-secondary text-sm">Aucun résultat pour « {apiQuery} »</div>
            )}
          </div>
        </div>
        {selectedDestination?.dest_id && (
          <div className="mt-3 text-sm text-royalblue">Destination résolue: dest_id = <span className="font-bold">{selectedDestination.dest_id}</span></div>
        )}
      </div>

      {/* Search and Filters (Local mock data) */}
      <div className="bg-card p-6 rounded-xl shadow-lg mb-6">
        <div className="grid md:grid-cols-3 gap-4">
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
          <select
            className="p-3 border rounded-xl"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="name">Trier par nom</option>
            <option value="region">Trier par région</option>
          </select>
        </div>
        <div className="mt-3 text-sm text-secondary">
          {filteredDestinations.length} destination(s) trouvée(s)
        </div>
      </div>

      {/* Destination Grid */}
      <div className="grid md:grid-cols-3 gap-6 mb-8">
        {filteredDestinations.map(dest => (
          <div
            key={dest.id}
            onClick={() => handleSelect(dest)}
            className={`bg-card rounded-xl shadow-lg overflow-hidden cursor-pointer transition ${selectedDestination?.id === dest.id ? 'ring-4 ring-oasis' : 'hover:shadow-2xl'
              }`}
          >
            <LazyImage
              src={`/images/destinations/${dest.photo}`}
              alt={dest.name}
              className="h-40"
              fallbackGradient="from-sahara to-oasis"
            >
              <div className="icon-location text-white" style={{ fontSize: '4rem', transform: 'rotate(-45deg)' }}></div>
            </LazyImage>
            <div className="p-4">
              <div className={`inline-block px-3 py-1 text-xs rounded-full mb-2 ${getRegionColor(dest.region)}`}>
                {dest.region}
              </div>
              <h3 className="text-xl font-bold text-text mb-2">{dest.name}</h3>
              <p className="text-secondary text-sm mb-3">{dest.description}</p>
              <div className="text-xs text-secondary mb-2">
                <strong>Attractions:</strong>{' '}
                {(() => {
                  const list = Array.isArray(dest.mainAttractions)
                    ? dest.mainAttractions
                    : Array.isArray(dest.attractions)
                      ? dest.attractions
                      : [];
                  return list.slice(0, 2).join(', ');
                })()}
              </div>
              <div className="text-xs text-royalblue font-bold">
                Meilleure saison: {dest.bestSeason}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Continue Button */}
      {selectedDestination && (
        <div className="bg-card p-6 rounded-xl shadow-lg">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-sm text-secondary">Destination sélectionnée:</p>
              <p className="text-2xl font-bold text-royalblue">{selectedDestination.name}</p>
            </div>
            <button
              onClick={handleContinue}
              className="bg-royalblue text-white px-8 py-3 rounded-xl hover:bg-mediterranean transition shadow-lg font-bold"
            >
              Continuer →
            </button>
          </div>
        </div>
      )}

      {/* Sticky action bar for better ergonomics */}
      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 transform z-40 w-[calc(100%-2rem)] md:w-auto">
        <div className="max-w-3xl mx-auto bg-card/95 backdrop-blur rounded-full shadow-2xl px-4 py-3 flex items-center justify-between gap-3 border border-section">
          <div className="flex items-center gap-2 overflow-hidden">
            <div className="w-8 h-8 rounded-full bg-royalblue text-white flex items-center justify-center">{selectedDestination ? '✓' : '!'}</div>
            <div className="text-sm truncate">
              {selectedDestination ? (
                <span className="text-text"><span className="font-bold">{selectedDestination.name}</span> sélectionnée</span>
              ) : (
                <span className="text-secondary">Sélectionnez une destination pour continuer</span>
              )}
            </div>
          </div>
          <button
            onClick={handleContinue}
            disabled={!selectedDestination || !!error}
            className={`px-6 py-2 rounded-full font-bold shadow ${selectedDestination && !error ? 'bg-royalblue text-white hover:bg-mediterranean' : 'bg-section text-secondary cursor-not-allowed'}`}
          >
            Continuer →
          </button>
        </div>
      </div>
    </div>
  );
};

DestinationSelection.propTypes = {
  onNext: PropTypes.func.isRequired,
  trip: PropTypes.shape({
    origin: PropTypes.string
  })
};

export default DestinationSelection;
