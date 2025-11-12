import { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import { getHotelsByDestination, filterHotels } from '../../services/dataService';
import { formatDualPrice } from '../../utils/constants';
import { searchHotels as searchHotelsAPI } from '../../services/searchService';

const HotelBooking = ({ destination, trip, onNext, onPrev }) => {
  const [selectedHotel, setSelectedHotel] = useState(null);
  const [priceRange] = useState([0, 50000]);
  const [filterStars, setFilterStars] = useState(0);
  const [sortBy, setSortBy] = useState('price'); // price, rating, or stars
  const [checkIn, setCheckIn] = useState(trip?.departureDate || '');
  const [checkOut, setCheckOut] = useState(trip?.returnDate || '');
  const [rooms, setRooms] = useState(1);
  const [filteredHotels, setFilteredHotels] = useState([]);
  const [baseHotels, setBaseHotels] = useState([]); // source list to filter (local or remote)
  const [attempted, setAttempted] = useState(false);
  const [loadingRemote, setLoadingRemote] = useState(false);
  const [remoteError, setRemoteError] = useState('');

  // Load hotels for selected destination
  useEffect(() => {
    if (destination?.id) {
      const loadHotels = () => {
        const destHotels = getHotelsByDestination(destination.id);
        setBaseHotels(destHotels);
        setFilteredHotels(destHotels);
      };
      loadHotels();
    }
  }, [destination]);

  // If we have a Booking.com dest_id and dates, fetch real hotels
  useEffect(() => {
    const run = async () => {
      if (!destination?.dest_id || !checkIn || !checkOut) return;
      try {
        setLoadingRemote(true);
        setRemoteError('');
        const adults = trip?.passengers || 2;
        const res = await searchHotelsAPI(destination.dest_id, checkIn, checkOut, adults);
        // Map common shape
        const items =
          (Array.isArray(res?.data) && res.data) ||
          (Array.isArray(res?.results) && res.results) ||
          (Array.isArray(res?.hotels) && res.hotels) ||
          (Array.isArray(res?.result) && res.result) ||
          [];
        const mapped = items.map((h, idx) => {
          const price = h?.priceBreakdown?.grossPrice?.value || h?.price?.value || h?.price || h?.minTotalPrice || h?.composite_price_breakdown?.gross_amount?.value || 0;
          const currency = h?.priceBreakdown?.grossPrice?.currency || h?.price?.currency || h?.currency || h?.composite_price_breakdown?.gross_amount?.currency || 'DZD';
          return {
            id: h.id || h.hotel_id || `remote-${idx}`,
            name: h.name || h.hotelName || 'Hôtel',
            star: h.stars || h.starRating || h.class || 3,
            guestRating: h.reviewScore || h.review_score || 4.2,
            reviewsCount: h.reviewCount || h.review_nr || 0,
            amenities: h.amenities || [],
            roomTypes: [],
            location: h.address || h.city || destination?.name || '',
            pricePerNight: Math.round(price) || 0,
            currency
          };
        });
        if (mapped.length > 0) {
          setBaseHotels(mapped);
          setFilteredHotels(mapped);
        }
      } catch (e) {
        setRemoteError('Impossible de charger les hôtels en direct. Affichage des données locales.');
      } finally {
        setLoadingRemote(false);
      }
    };
    run();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [destination?.dest_id, checkIn, checkOut]);

  // Apply filters when price range or star filter changes
  useEffect(() => {
    const applyFilters = async () => {
      let filtered = await filterHotels({
        // When baseHotels holds remote data, don't re-filter by destinationId inside dataService
        destinationId: destination?.id,
        minPrice: priceRange[0],
        maxPrice: priceRange[1],
        minStars: filterStars,
        sourceHotels: baseHotels
      });

      // Apply sorting
      if (sortBy === 'price') {
        filtered = [...filtered].sort((a, b) => a.pricePerNight - b.pricePerNight);
      } else if (sortBy === 'rating') {
        filtered = [...filtered].sort((a, b) => b.guestRating - a.guestRating);
      } else if (sortBy === 'stars') {
        filtered = [...filtered].sort((a, b) => b.star - a.star);
      }

      setFilteredHotels(filtered);
    };
    applyFilters();
  }, [destination?.id, priceRange, filterStars, sortBy, baseHotels]);

  // Prefill dates from trip when provided
  useEffect(() => {
    if (trip?.departureDate) setCheckIn(trip.departureDate);
    if (trip?.returnDate) setCheckOut(trip.returnDate);
  }, [trip]);

  const calculateNights = () => {
    if (!checkIn || !checkOut) return 0;
    const start = new Date(checkIn);
    const end = new Date(checkOut);
    const diff = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
    return diff > 0 ? diff : 0;
  };

  const nights = calculateNights();
  const dateOrderInvalid = checkIn && checkOut ? (new Date(checkOut) <= new Date(checkIn)) : false;
  const canContinue = !!(selectedHotel && checkIn && checkOut && nights > 0 && !dateOrderInvalid);

  const handleContinue = () => {
    setAttempted(true);
    if (canContinue) {
      const n = calculateNights();
      onNext({ hotel: { ...selectedHotel, checkIn, checkOut, rooms, nights: n, totalPrice: selectedHotel.pricePerNight * n * rooms } });
    } else {
      // Scroll to top to reveal errors
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  };

  return (
    <div>
      <h2 className="text-3xl font-bold text-royalblue mb-2">Choisissez Votre Hébergement</h2>
      <p className="text-secondary mb-6">Destination: <span className="font-bold text-text">{destination?.name}</span></p>
      {destination?.dest_id && (
        <div className="mb-4 text-xs text-secondary">dest_id Booking.com: <span className="font-mono">{destination.dest_id}</span></div>
      )}
      {loadingRemote && (
        <div className="mb-4 p-3 rounded-xl bg-section text-secondary text-sm">Chargement des hôtels en direct…</div>
      )}
      {remoteError && (
        <div className="mb-4 p-3 rounded-xl bg-amber/10 border border-amber/40 text-amber text-sm">{remoteError}</div>
      )}

      {/* Filters */}
      <div className="bg-card p-6 rounded-xl shadow-lg mb-6">
        <div className="grid md:grid-cols-5 gap-4">
          <div>
            <label className="block text-sm font-bold text-text mb-2">Check-in *</label>
            <input type="date" className={`w-full p-3 border rounded-xl ${attempted && !checkIn ? 'border-coral' : ''}`} value={checkIn} onChange={(e) => setCheckIn(e.target.value)} />
            {attempted && !checkIn && <p className="text-coral text-xs mt-1">La date de check-in est requise</p>}
          </div>
          <div>
            <label className="block text-sm font-bold text-text mb-2">Check-out *</label>
            <input type="date" className={`w-full p-3 border rounded-xl ${attempted && (!checkOut || dateOrderInvalid) ? 'border-coral' : ''}`} value={checkOut} onChange={(e) => setCheckOut(e.target.value)} />
            {attempted && !checkOut && <p className="text-coral text-xs mt-1">La date de check-out est requise</p>}
            {attempted && checkOut && dateOrderInvalid && <p className="text-coral text-xs mt-1">Le check-out doit être après le check-in</p>}
          </div>
          <div>
            <label className="block text-sm font-bold text-text mb-2">Chambres</label>
            <input type="number" min="1" className="w-full p-3 border rounded-xl" value={rooms} onChange={(e) => setRooms(parseInt(e.target.value || '1'))} />
          </div>
          <div>
            <label className="block text-sm font-bold text-text mb-2">Étoiles minimum</label>
            <select className="w-full p-3 border rounded-xl" value={filterStars} onChange={(e) => setFilterStars(parseInt(e.target.value))}>
              <option value="0">Tous</option>
              <option value="2">2 étoiles</option>
              <option value="3">3 étoiles</option>
              <option value="4">4 étoiles</option>
              <option value="5">5 étoiles</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-bold text-text mb-2">Trier par</label>
            <select className="w-full p-3 border rounded-xl" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
              <option value="price">Prix croissant</option>
              <option value="rating">Note décroissante</option>
              <option value="stars">Étoiles décroissant</option>
            </select>
          </div>
        </div>
        <div className="mt-3 text-sm text-secondary">
          {filteredHotels.length} hôtel(s) disponible(s)
        </div>
      </div>

      {/* Hotel Listings */}
      <div className="space-y-4 mb-8">
        {filteredHotels.map(hotel => (
          <div
            key={hotel.id}
            onClick={() => setSelectedHotel(hotel)}
            className={`bg-card p-6 rounded-xl shadow-lg cursor-pointer transition ${selectedHotel?.id === hotel.id ? 'ring-4 ring-oasis' : 'hover:shadow-2xl'
              }`}
          >
            <div className="flex justify-between items-start">
              <div className="flex-1">
                <div className="flex items-center mb-2">
                  <h3 className="text-2xl font-bold text-text mr-3">{hotel.name}</h3>
                  <div className="flex gap-0.5">
                    {[...Array(hotel.star)].map((_, i) => (
                      <span key={i} className="icon-star text-amber"></span>
                    ))}
                  </div>
                </div>
                <p className="text-secondary mb-3">
                  <span className="icon-location inline-flex mr-1" style={{ fontSize: '1rem', transform: 'rotate(-45deg)' }}></span>
                  {hotel.location}
                </p>
                <div className="flex flex-wrap gap-2 mb-3">
                  {hotel.amenities.map((amenity, idx) => (
                    <span key={idx} className="px-3 py-1 bg-section text-text text-xs rounded-full">
                      {amenity}
                    </span>
                  ))}
                </div>
                <div className="flex items-center space-x-4 text-sm">
                  <div className="flex items-center">
                    <span className="text-amber font-bold mr-1">{hotel.guestRating}</span>
                    <span className="text-secondary">/ 5</span>
                  </div>
                  <span className="text-secondary">({hotel.reviewsCount} avis)</span>
                </div>
                <div className="mt-2 text-sm text-secondary">
                  Types de chambres: {hotel.roomTypes.join(', ')}
                </div>
              </div>
              <div className="text-right ml-6">
                {(() => {
                  const { primary, secondary } = formatDualPrice({ amount: hotel.pricePerNight, currency: hotel.currency });
                  return (
                    <>
                      <div className="text-3xl font-bold text-royalblue mb-1">{primary}</div>
                      <div className="text-sm text-secondary">par nuit • {secondary}</div>
                    </>
                  );
                })()}
                {calculateNights() > 0 && selectedHotel?.id === hotel.id && (
                  <div className="mt-3 p-3 bg-section rounded-lg">
                    <div className="text-sm text-secondary">{calculateNights()} nuit(s) × {rooms} chambre(s)</div>
                    {(() => {
                      const amt = hotel.pricePerNight * calculateNights() * rooms;
                      const { primary, secondary } = formatDualPrice({ amount: amt, currency: hotel.currency });
                      return (
                        <>
                          <div className="text-xl font-bold text-text">{primary}</div>
                          <div className="text-xs text-secondary">{secondary}</div>
                        </>
                      );
                    })()}
                  </div>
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
        {selectedHotel && checkIn && checkOut && (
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
              {selectedHotel ? (
                <span className="text-text"><span className="font-bold">{selectedHotel.name}</span> sélectionné</span>
              ) : (
                <span className="text-secondary">Choisissez un hôtel et des dates</span>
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

HotelBooking.propTypes = {
  destination: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    dest_id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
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

export default HotelBooking;
