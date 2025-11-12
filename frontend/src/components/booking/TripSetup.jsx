import { useState } from 'react';
import PropTypes from 'prop-types';
import { WILAYAS } from '../../utils/constants';

const TripSetup = ({ onNext, initialTrip }) => {
  const [origin, setOrigin] = useState(initialTrip?.origin || 'Alger');
  const [departureDate, setDepartureDate] = useState(initialTrip?.departureDate || '');
  const [returnDate, setReturnDate] = useState(initialTrip?.returnDate || '');
  const [passengers, setPassengers] = useState(initialTrip?.passengers || 1);
  const [attempted, setAttempted] = useState(false);

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const depDateObj = departureDate ? new Date(departureDate) : null;
  const retDateObj = returnDate ? new Date(returnDate) : null;
  const isDepartureInPast = depDateObj ? (depDateObj < today) : false;
  const dateOrderInvalid = depDateObj && retDateObj ? (retDateObj <= depDateObj) : false;
  const canContinue = origin && departureDate && returnDate && passengers >= 1 && !dateOrderInvalid && !isDepartureInPast;

  const handleContinue = () => {
    setAttempted(true);
    if (!canContinue) return;
    onNext({ trip: { origin, departureDate, returnDate, passengers } });
  };

  return (
    <div>
      <h2 className="text-3xl font-bold text-royalblue mb-2">Définissez Votre Voyage</h2>
      <p className="text-secondary mb-6">Choisissez votre point de départ et vos dates d&apos;aller/retour.</p>

      <div className="bg-card p-6 rounded-xl shadow-lg mb-6">
        <div className="grid md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-bold text-text mb-2">Départ de</label>
            <select className="w-full p-3 border rounded-xl" value={origin} onChange={(e) => setOrigin(e.target.value)}>
              {WILAYAS.map((w) => (
                <option key={w} value={w}>{w}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-bold text-text mb-2">Date de départ *</label>
            <input type="date" className={`w-full p-3 border rounded-xl ${attempted && (!departureDate || isDepartureInPast) ? 'border-coral' : ''}`} value={departureDate} onChange={(e) => setDepartureDate(e.target.value)} min={new Date().toISOString().split('T')[0]} />
            {attempted && !departureDate && <p className="text-coral text-xs mt-1">La date de départ est requise</p>}
            {attempted && departureDate && isDepartureInPast && <p className="text-coral text-xs mt-1">La date de départ ne peut pas être dans le passé</p>}
          </div>
          <div>
            <label className="block text-sm font-bold text-text mb-2">Date de retour *</label>
            <input type="date" className={`w-full p-3 border rounded-xl ${attempted && (!returnDate || dateOrderInvalid) ? 'border-coral' : ''}`} value={returnDate} onChange={(e) => setReturnDate(e.target.value)} min={departureDate || new Date().toISOString().split('T')[0]} />
            {attempted && !returnDate && <p className="text-coral text-xs mt-1">La date de retour est requise</p>}
            {attempted && returnDate && dateOrderInvalid && <p className="text-coral text-xs mt-1">La date de retour doit être postérieure</p>}
          </div>
          <div>
            <label className="block text-sm font-bold text-text mb-2">Passagers</label>
            <input type="number" min="1" className="w-full p-3 border rounded-xl" value={passengers} onChange={(e) => setPassengers(parseInt(e.target.value || '1'))} />
          </div>
        </div>
      </div>

      <div className="flex justify-end">
        <button onClick={handleContinue} className={`bg-royalblue text-white px-8 py-3 rounded-xl hover:bg-mediterranean transition shadow-lg font-bold ${!canContinue ? 'opacity-70 cursor-not-allowed' : ''}`} disabled={!canContinue}>
          Continuer →
        </button>
      </div>

      {/* Sticky footer */}
      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 transform z-40 w-[calc(100%-2rem)] md:w-auto">
        <div className="max-w-3xl mx-auto bg-card/95 backdrop-blur rounded-full shadow-2xl px-4 py-3 flex items-center justify-between gap-3 border border-section">
          <div className="text-sm truncate">
            {origin && departureDate && returnDate ? (
              <span className="text-text"><span className="font-bold">{origin}</span> • {departureDate} → {returnDate} • {passengers} voyageur(s)</span>
            ) : (
              <span className="text-secondary">Renseignez votre ville de départ et vos dates</span>
            )}
          </div>
          <button onClick={handleContinue} disabled={!canContinue} className={`px-6 py-2 rounded-full font-bold shadow ${canContinue ? 'bg-royalblue text-white hover:bg-mediterranean' : 'bg-section text-secondary cursor-not-allowed'}`}>
            Continuer →
          </button>
        </div>
      </div>
    </div>
  );
};

TripSetup.propTypes = {
  onNext: PropTypes.func.isRequired,
  initialTrip: PropTypes.shape({
    origin: PropTypes.string,
    departureDate: PropTypes.string,
    returnDate: PropTypes.string,
    passengers: PropTypes.number
  })
};

export default TripSetup;
