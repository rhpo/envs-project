import { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import { getAllTransport, filterTransport } from '../../services/dataService';
import { formatDualPrice } from '../../utils/constants';
import { searchFlights as searchFlightsAPI } from '../../services/searchService';
import { cityToIata } from '../../utils/iata';

const TransportBooking = ({ destination, trip, onNext, onPrev }) => {
  const [selectedTransport, setSelectedTransport] = useState(null);
  const [filterType, setFilterType] = useState('');
  const [sortBy, setSortBy] = useState('price'); // price or time
  const [departureDate, setDepartureDate] = useState(trip?.departureDate || '');
  const [returnDate, setReturnDate] = useState(trip?.returnDate || '');
  const [passengers, setPassengers] = useState(1);
  const [transportOptions, setTransportOptions] = useState([]);
  const [filteredTransport, setFilteredTransport] = useState([]);
  const [attempted, setAttempted] = useState(false);
  const [loadingFlights, setLoadingFlights] = useState(false);
  const [flightsError, setFlightsError] = useState('');

  // Load all transport options on mount
  useEffect(() => {
    const loadTransport = () => {
      const allTransport = getAllTransport();
      setTransportOptions(allTransport);
      setFilteredTransport(allTransport);
    };
    loadTransport();
  }, []);

  // Prefill dates from trip when provided
  useEffect(() => {
    if (trip?.departureDate) setDepartureDate(trip.departureDate);
    if (trip?.returnDate) setReturnDate(trip.returnDate);
    if (trip?.passengers) setPassengers(trip.passengers);
  }, [trip]);

  // Fetch real flights from Amadeus when we have necessary info
  useEffect(() => {
    const run = async () => {
      const originCity = trip?.origin;
      const destCity = destination?.name;
      if (!originCity || !destCity || !departureDate) return;
      const origin = cityToIata(originCity);
      const dest = cityToIata(destCity);
      if (!origin || !dest) return;
      try {
        setLoadingFlights(true);
        setFlightsError('');
        const res = await searchFlightsAPI(origin, dest, departureDate, returnDate || null, passengers || 1);
        const offers = Array.isArray(res?.data) ? res.data : [];
        const carriersDict = res?.meta?.dictionaries?.carriers || {};
        const toTime = (s) => (s ? new Date(s).toLocaleString() : '');
        const isoDur = (d) => (d || '').replace('PT', '').toLowerCase();
        const mapped = offers.slice(0, 20).map((o) => {
          const it = o.itineraries?.[0];
          const segs = it?.segments || [];
          const dep = segs[0]?.departure?.at;
          const arr = segs[segs.length - 1]?.arrival?.at;
          const carriers = Array.from(new Set(segs.map(s => carriersDict[s.carrierCode] || s.carrierCode))).filter(Boolean);
          return {
            id: `flight-${o.id}`,
            type: 'Avion',
            company: carriers.length > 1 ? `${carriers[0]} +` : (carriers[0] || 'Compagnie'),
            route: `${origin} → ${dest}`,
            // Helpful for city-based matching, in addition to IATA route
            routeCity: `${originCity} → ${destCity}`,
            departureTime: toTime(dep),
            arrivalTime: toTime(arr),
            duration: isoDur(it?.duration),
            price: Math.round(parseFloat(o.price?.total || 0)),
            currency: o.price?.currency || 'DZD',
            class: o.travelerPricings?.[0]?.fareDetailsBySegment?.[0]?.cabin || undefined,
            availableSeats: o.numberOfBookableSeats || undefined
          };
        });
        // Merge with non-flight mock transport (e.g., bus/train/car)
        const nonFlights = getAllTransport().filter(t => t.type !== 'Avion');
        const all = [...mapped, ...nonFlights];
        setTransportOptions(all);
        // Immediately apply route + current filters
        const norm = (s) => (s || '').toString().toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '').replace(/\s+/g, '');
        const targetCity = norm(`${originCity}-${destCity}`);
        const targetCityArrow = norm(`${originCity}→${destCity}`);
        const targetIata = norm(`${origin}-${dest}`);
        const targetIataArrow = norm(`${origin}→${dest}`);
        const base = all.filter(t => {
          if (!t.route) return true; // keep items like car rentals without a fixed route
          const r = norm(t.route || t.routeCity);
          return r.includes(targetCity) || r.includes(targetCityArrow) || r.includes(targetIata) || r.includes(targetIataArrow);
        });
        let filtered = filterTransport({ type: filterType || null, sourceTransport: base });
        if (sortBy === 'price') {
          filtered = [...filtered].sort((a, b) => (a.price || a.dailyRate || 0) - (b.price || b.dailyRate || 0));
        } else if (sortBy === 'time' && filtered.every(t => t.departureTime)) {
          filtered = [...filtered].sort((a, b) => (a.departureTime || '').localeCompare(b.departureTime || ''));
        }
        setFilteredTransport(filtered);
      } catch (e) {
        setFlightsError('Impossible de charger les vols en direct.');
      } finally {
        setLoadingFlights(false);
      }
    };
    run();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [destination?.name, trip?.origin, departureDate, returnDate, passengers]);

  // Apply filters when type filter changes
  useEffect(() => {
    const applyFilters = () => {
      let base = [...transportOptions];
      // Enforce route constraint if we know origin/destination
      const originCity = trip?.origin;
      const destCity = destination?.name;
      if (originCity && destCity) {
        const o = cityToIata(originCity);
        const d = cityToIata(destCity);
        const norm = (s) => (s || '').toString().toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '').replace(/\s+/g, '');
        const targetCity = norm(`${originCity}-${destCity}`);
        const targetCityArrow = norm(`${originCity}→${destCity}`);
        const targetIata = norm(`${o}-${d}`);
        const targetIataArrow = norm(`${o}→${d}`);
        base = base.filter(t => {
          if (!t.route) return true; // keep items without explicit route (e.g., rental cars)
          const r = norm(t.route || t.routeCity);
          return r.includes(targetCity) || r.includes(targetCityArrow) || r.includes(targetIata) || r.includes(targetIataArrow);
        });
      }
      if (filterType) {
        base = base.filter(t => t.type === filterType);
      }
      // Apply sorting
      if (sortBy === 'price') {
        base.sort((a, b) => (a.price || a.dailyRate || 0) - (b.price || b.dailyRate || 0));
      } else if (sortBy === 'time') {
        base.sort((a, b) => (a.departureTime || '').localeCompare(b.departureTime || ''));
      }
      setFilteredTransport(base);
    };
    applyFilters();
  }, [filterType, sortBy, transportOptions, destination?.name, trip?.origin]);

  const dateOrderInvalid = departureDate && returnDate ? (new Date(returnDate) <= new Date(departureDate)) : false;
  const canContinue = !!(selectedTransport && departureDate && returnDate && passengers >= 1 && !dateOrderInvalid);

  const handleContinue = () => {
    setAttempted(true);
    if (canContinue) {
      onNext({ transport: { ...selectedTransport, departureDate, returnDate, passengers } });
    } else {
      // Scroll to top to reveal errors
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  };

  return (
    <div>
      <h2 className="text-3xl font-bold text-royalblue mb-2">Réservez Votre Transport</h2>
      <p className="text-secondary mb-6">Destination: <span className="font-bold text-text">{destination?.name}</span></p>
      {loadingFlights && (
        <div className="mb-4 p-3 rounded-xl bg-section text-secondary text-sm">Chargement des vols (Amadeus)…</div>
      )}
      {flightsError && (
        <div className="mb-4 p-3 rounded-xl bg-amber/10 border border-amber/40 text-amber text-sm">{flightsError}</div>
      )}

      {/* Filters */}
      <div className="bg-card p-6 rounded-xl shadow-lg mb-6">
        <div className="grid md:grid-cols-5 gap-4">
          <div>
            <label className="block text-sm font-bold text-text mb-2">Type de transport</label>
            <select className="w-full p-3 border rounded-xl" value={filterType} onChange={(e) => setFilterType(e.target.value)}>
              <option value="">Tous</option>
              <option value="Avion">Avion</option>
              <option value="Bus">Bus</option>
              <option value="Train">Train</option>
              <option value="Voiture">Voiture (Location)</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-bold text-text mb-2">Date de départ *</label>
            <input type="date" className={`w-full p-3 border rounded-xl ${attempted && !departureDate ? 'border-coral' : ''}`} value={departureDate} onChange={(e) => setDepartureDate(e.target.value)} />
            {attempted && !departureDate && <p className="text-coral text-xs mt-1">La date de départ est requise</p>}
          </div>
          <div>
            <label className="block text-sm font-bold text-text mb-2">Date de retour *</label>
            <input type="date" className={`w-full p-3 border rounded-xl ${attempted && (!returnDate || dateOrderInvalid) ? 'border-coral' : ''}`} value={returnDate} onChange={(e) => setReturnDate(e.target.value)} />
            {attempted && !returnDate && <p className="text-coral text-xs mt-1">La date de retour est requise</p>}
            {attempted && returnDate && dateOrderInvalid && <p className="text-coral text-xs mt-1">La date de retour doit être postérieure à la date de départ</p>}
          </div>
          <div>
            <label className="block text-sm font-bold text-text mb-2">Passagers *</label>
            <input type="number" min="1" className={`w-full p-3 border rounded-xl ${attempted && (!passengers || passengers < 1) ? 'border-coral' : ''}`} value={passengers} onChange={(e) => setPassengers(parseInt(e.target.value || '0'))} />
            {attempted && (!passengers || passengers < 1) && <p className="text-coral text-xs mt-1">Au moins 1 passager</p>}
          </div>
          <div>
            <label className="block text-sm font-bold text-text mb-2">Trier par</label>
            <select className="w-full p-3 border rounded-xl" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
              <option value="price">Prix croissant</option>
              <option value="time">Horaire départ</option>
            </select>
          </div>
        </div>
        <div className="mt-3 text-sm text-secondary">
          {filteredTransport.length} option(s) disponible(s)
        </div>
      </div>

      {/* Transport Options */}
      <div className="space-y-4 mb-8">
        {filteredTransport.map(transport => (
          <div
            key={transport.id}
            onClick={() => setSelectedTransport(transport)}
            className={`bg-card p-6 rounded-xl shadow-lg cursor-pointer transition ${selectedTransport?.id === transport.id ? 'ring-4 ring-oasis' : 'hover:shadow-2xl'
              }`}
          >
            <div className="flex justify-between items-start">
              <div>
                <div className="inline-block px-3 py-1 bg-mediterranean text-white text-xs rounded-full mb-2">
                  {transport.type}
                </div>
                <h3 className="text-xl font-bold text-text mb-1">{transport.company}</h3>
                {transport.route && (
                  <p className="text-lg text-secondary mb-2">{transport.route}</p>
                )}
                {transport.vehicle && (
                  <p className="text-lg text-secondary mb-2">{transport.vehicle} - {transport.description}</p>
                )}
                <div className="grid md:grid-cols-3 gap-4 text-sm mt-3">
                  {transport.departureTime && (
                    <div>
                      <span className="text-secondary">Départ:</span>
                      <p className="font-bold">{transport.departureTime}</p>
                    </div>
                  )}
                  {transport.arrivalTime && (
                    <div>
                      <span className="text-secondary">Arrivée:</span>
                      <p className="font-bold">{transport.arrivalTime}</p>
                    </div>
                  )}
                  {transport.duration && (
                    <div>
                      <span className="text-secondary">Durée:</span>
                      <p className="font-bold">{transport.duration}</p>
                    </div>
                  )}
                  {transport.dailyRate && (
                    <div>
                      <span className="text-secondary">Tarif/jour:</span>
                      {(() => {
                        const { primary, secondary } = formatDualPrice({ amount: transport.dailyRate, currency: transport.currency });
                        return (
                          <>
                            <p className="font-bold">{primary}</p>
                            <p className="text-xs text-secondary">{secondary}</p>
                          </>
                        );
                      })()}
                    </div>
                  )}
                  {transport.includedKm && (
                    <div>
                      <span className="text-secondary">Km inclus:</span>
                      <p className="font-bold">{transport.includedKm} km</p>
                    </div>
                  )}
                </div>
              </div>
              <div className="text-right">
                {(() => {
                  const amt = transport.price || transport.dailyRate || 0;
                  const { primary, secondary } = formatDualPrice({ amount: amt, currency: transport.currency });
                  return (
                    <>
                      <div className="text-3xl font-bold text-royalblue mb-2">{primary}</div>
                      <div className="text-sm text-secondary mb-2">{secondary}</div>
                    </>
                  );
                })()}
                {transport.class && (
                  <div className="text-sm text-secondary">{transport.class}</div>
                )}
                {transport.availableSeats && (
                  <div className="text-sm text-secondary">{transport.availableSeats} places disponibles</div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Navigation */}
      <div className="flex justify-between">
        <button
          onClick={onPrev}
          className="bg-secondary text-white px-8 py-3 rounded-xl hover:bg-text transition shadow-lg"
        >
          ← Retour
        </button>
        {selectedTransport && (
          <button
            onClick={handleContinue}
            className="bg-royalblue text-white px-8 py-3 rounded-xl hover:bg-mediterranean transition shadow-lg font-bold"
          >
            Continuer →
          </button>
        )}
      </div>

      {/* Sticky action bar */}
      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 transform z-40 w-[calc(100%-2rem)] md:w-auto">
        <div className="max-w-3xl mx-auto bg-card/95 backdrop-blur rounded-full shadow-2xl px-4 py-3 flex items-center justify-between gap-3 border border-section">
          <div className="flex items-center gap-2 overflow-hidden">
            <button
              onClick={onPrev}
              className="px-4 py-2 rounded-full bg-section text-text hover:bg-secondary/10"
            >
              ← Retour
            </button>
            <div className="text-sm truncate">
              {selectedTransport ? (
                <span className="text-text"><span className="font-bold">{selectedTransport.type}</span> sélectionné</span>
              ) : (
                <span className="text-secondary">Choisissez un transport pour continuer</span>
              )}
            </div>
          </div>
          <button
            onClick={handleContinue}
            disabled={!canContinue}
            className={`px-6 py-2 rounded-full font-bold shadow ${canContinue ? 'bg-royalblue text-white hover:bg-mediterranean' : 'bg-section text-secondary cursor-not-allowed'}`}
          >
            Continuer →
          </button>
        </div>
      </div>
    </div>
  );
};

TransportBooking.propTypes = {
  destination: PropTypes.shape({
    id: PropTypes.number,
    name: PropTypes.string
  }),
  trip: PropTypes.shape({
    origin: PropTypes.string,
    departureDate: PropTypes.string,
    returnDate: PropTypes.string,
    passengers: PropTypes.number
  }),
  onNext: PropTypes.func.isRequired,
  onPrev: PropTypes.func.isRequired
};

export default TransportBooking;
