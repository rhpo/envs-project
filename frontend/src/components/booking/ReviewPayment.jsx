import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PropTypes from 'prop-types';
import { PAYMENT_METHODS, formatDualPrice, toDZD, API_CONFIG } from '../../utils/constants';
import { showError, showSuccess } from '../../utils/toast';

const ReviewPayment = ({ bookingData, onEdit }) => {
  const [paymentMethod, setPaymentMethod] = useState('hand_delivery'); // Paiement en main propre par défaut (démo)
  const [cardDetails, setCardDetails] = useState({ number: '', name: '', expiry: '', cvv: '' });
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [attempted, setAttempted] = useState(false);
  const navigate = useNavigate();

  const { destination, transport, hotel, activities } = bookingData;

  // Calculate costs canonicalized in DZD (mock data is DZD; future live API may be EUR)
  const transportCostDZD = toDZD(transport?.price || transport?.dailyRate || 0, transport?.currency || 'DZD');
  const hotelCostDZD = toDZD(hotel?.totalPrice || 0, hotel?.currency || 'DZD');
  const activitiesCostDZD = (activities || []).reduce((sum, a) => sum + toDZD(a.price || 0, a.currency || 'DZD'), 0);
  const subtotalDZD = transportCostDZD + hotelCostDZD + activitiesCostDZD;
  const taxesDZD = Math.round(subtotalDZD * 0.05); // 5% tax
  const totalDZD = subtotalDZD + taxesDZD;

  // --- Validation helpers ---
  const isCardNumberValid = (num) => /^[0-9]{16}$/.test((num || '').replace(/\s+/g, ''));
  const isNameValid = (name) => (name || '').trim().length >= 2;
  const isExpiryValid = (exp) => {
    // MM/YY and not expired
    const m = /^(0[1-9]|1[0-2])\/(\d{2})$/.exec(exp || '');
    if (!m) return false;
    const [, mm, yy] = m;
    const month = parseInt(mm, 10);
    const year = 2000 + parseInt(yy, 10);
    const now = new Date();
    const lastDay = new Date(year, month, 0); // last day of month
    return lastDay >= new Date(now.getFullYear(), now.getMonth(), 1);
  };
  const isCVVValid = (cvv) => /^\d{3}$/.test(cvv || '');

  const requiresCard = paymentMethod === 'cib' || paymentMethod === 'edahabia';
  const cardErrors = useMemo(() => ({
    number: requiresCard && !isCardNumberValid(cardDetails.number),
    name: requiresCard && !isNameValid(cardDetails.name),
    expiry: requiresCard && !isExpiryValid(cardDetails.expiry),
    cvv: requiresCard && !isCVVValid(cardDetails.cvv),
  }), [requiresCard, cardDetails]);

  const selectionIncomplete = !destination || !transport || !hotel;

  const canPay = !selectionIncomplete && acceptTerms && (
    requiresCard ? (!cardErrors.number && !cardErrors.name && !cardErrors.expiry && !cardErrors.cvv) : true
  );

  const handlePayment = async () => {
    setAttempted(true);
    if (!canPay) return;
    setIsProcessing(true);

    try {
      const token = localStorage.getItem('token');

      // Préparer les données de réservation
      const bookingPayload = {
        trip: bookingData.trip,
        destination: bookingData.destination,
        transport: bookingData.transport,
        hotel: bookingData.hotel,
        activities: bookingData.activities || [],
        costs: {
          transport: transportCostDZD,
          hotel: hotelCostDZD,
          activities: activitiesCostDZD,
          subtotal: subtotalDZD,
          taxes: taxesDZD,
          total: totalDZD,
          currency: 'DZD'
        },
        payment: {
          method: paymentMethod,
          status: 'completed' // Pour démo
        }
      };

      const response = await fetch(`${API_CONFIG.BASE_URL}/api/bookings`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(bookingPayload)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Erreur lors de la réservation');
      }

      // Succès - naviguer vers confirmation avec bookingRef réel
      const savedBooking = data.data.booking;
      showSuccess('Réservation confirmée avec succès !');
      navigate('/confirmation', {
        state: {
          bookingData: {
            ...bookingData,
            total: totalDZD,
            bookingRef: savedBooking.bookingRef,
            id: savedBooking._id
          }
        }
      });
    } catch (error) {
      setIsProcessing(false);
      showError(`Erreur: ${error.message}`);
      if (import.meta.env.DEV) {
        // eslint-disable-next-line no-console
        console.error('Erreur réservation:', error);
      }
    }
  };

  return (
    <div>
      <h2 className="text-3xl font-bold text-royalblue mb-6">Récapitulatif et Paiement</h2>

      {(selectionIncomplete || (attempted && !acceptTerms)) && (
        <div className="mb-6 p-4 rounded-xl border border-amber/40 bg-amber/10 text-amber" role="alert" aria-live="polite">
          {selectionIncomplete ? (
            <div className="font-bold">Veuillez compléter toutes les étapes (destination, transport, hébergement) avant le paiement.</div>
          ) : (
            <div className="font-bold">Vous devez accepter les conditions générales pour poursuivre.</div>
          )}
        </div>
      )}

      <div className="grid md:grid-cols-3 gap-6">
        {/* Trip Summary */}
        <div className="md:col-span-2 space-y-6">
          {/* Destination */}
          <div className="bg-card p-6 rounded-xl shadow-lg">
            <div className="flex justify-between items-start mb-4">
              <h3 className="text-xl font-bold text-text">Destination</h3>
              <button onClick={() => onEdit(1)} className="text-royalblue hover:text-mediterranean font-bold text-sm">Modifier</button>
            </div>
            <div className="text-2xl font-bold text-royalblue">{destination?.name}</div>
            <p className="text-secondary">{destination?.region}</p>
          </div>

          {/* Transport */}
          <div className="bg-card p-6 rounded-xl shadow-lg">
            <div className="flex justify-between items-start mb-4">
              <h3 className="text-xl font-bold text-text">Transport</h3>
              <button onClick={() => onEdit(2)} className="text-royalblue hover:text-mediterranean font-bold text-sm">Modifier</button>
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-secondary">Type:</p>
                <p className="font-bold text-text">{transport?.type} - {transport?.company}</p>
              </div>
              {transport?.route && (
                <div>
                  <p className="text-sm text-secondary">Trajet:</p>
                  <p className="font-bold text-text">{transport?.route}</p>
                </div>
              )}
              {transport?.departureDate && (
                <div>
                  <p className="text-sm text-secondary">Départ:</p>
                  <p className="font-bold text-text">{transport?.departureDate}</p>
                </div>
              )}
              {transport?.returnDate && (
                <div>
                  <p className="text-sm text-secondary">Retour:</p>
                  <p className="font-bold text-text">{transport?.returnDate}</p>
                </div>
              )}
              <div>
                <p className="text-sm text-secondary">Prix:</p>
                {(() => {
                  const { primary, secondary } = formatDualPrice({ amount: transport?.price || transport?.dailyRate || 0, currency: transport?.currency || 'DZD' });
                  return (
                    <>
                      <p className="font-bold text-royalblue">{primary}</p>
                      <p className="text-xs text-secondary">{secondary}</p>
                    </>
                  );
                })()}
              </div>
            </div>
          </div>

          {/* Hotel */}
          <div className="bg-card p-6 rounded-xl shadow-lg">
            <div className="flex justify-between items-start mb-4">
              <h3 className="text-xl font-bold text-text">Hébergement</h3>
              <button onClick={() => onEdit(3)} className="text-royalblue hover:text-mediterranean font-bold text-sm">Modifier</button>
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-secondary">Hôtel:</p>
                <p className="font-bold text-text">{hotel?.name}</p>
                <div className="flex gap-0.5 mt-1">
                  {hotel?.star && [...Array(hotel.star)].map((_, i) => (
                    <span key={i} className="icon-star text-amber text-sm"></span>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-sm text-secondary">Dates:</p>
                <p className="font-bold text-text">{hotel?.checkIn} → {hotel?.checkOut}</p>
                <p className="text-sm text-secondary">{hotel?.nights} nuit(s), {hotel?.rooms} chambre(s)</p>
              </div>
              <div>
                <p className="text-sm text-secondary">Prix:</p>
                {(() => {
                  const { primary, secondary } = formatDualPrice({ amount: hotel?.totalPrice || 0, currency: hotel?.currency || 'DZD' });
                  return (
                    <>
                      <p className="font-bold text-royalblue">{primary}</p>
                      <p className="text-xs text-secondary">{secondary}</p>
                    </>
                  );
                })()}
              </div>
            </div>
          </div>

          {/* Activities */}
          <div className="bg-card p-6 rounded-xl shadow-lg">
            <div className="flex justify-between items-start mb-4">
              <h3 className="text-xl font-bold text-text">Activités ({activities?.length || 0})</h3>
              <button onClick={() => onEdit(4)} className="text-royalblue hover:text-mediterranean font-bold text-sm">Modifier</button>
            </div>
            {activities && activities.length > 0 ? (
              <div className="space-y-3">
                {activities.map(activity => (
                  <div key={activity.id} className="flex justify-between items-center p-3 bg-section rounded-lg">
                    <div>
                      <p className="font-bold text-text">{activity.name}</p>
                      <p className="text-sm text-secondary">{activity.duration} • {activity.category}</p>
                    </div>
                    <div className="text-right">
                      {(() => {
                        const { primary, secondary } = formatDualPrice({ amount: activity.price || 0, currency: activity.currency || 'DZD' });
                        return (
                          <>
                            <p className="font-bold text-royalblue">{primary}</p>
                            <p className="text-xs text-secondary">{secondary}</p>
                          </>
                        );
                      })()}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-secondary">Aucune activité sélectionnée</p>
            )}
          </div>

          {/* Payment Method */}
          <div className="bg-card p-6 rounded-xl shadow-lg">
            <h3 className="text-xl font-bold text-text mb-4">Méthode de Paiement</h3>
            <div className="space-y-3 mb-6">
              {PAYMENT_METHODS.filter(pm => pm.enabled).map(method => (
                <label
                  key={method.id}
                  className={`flex items-center gap-3 p-4 border-2 rounded-xl cursor-pointer transition-all ${paymentMethod === method.id
                    ? 'border-oasis bg-royalblue/10'
                    : 'border-border hover:border-oasis/50'
                    }`}
                >
                  <input
                    type="radio"
                    name="payment"
                    value={method.id}
                    checked={paymentMethod === method.id}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="w-4 h-4 text-royalblue"
                  />
                  <span className="text-2xl">{method.icon}</span>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-text">{method.name}</span>
                      {method.demo && (
                        <span className="text-xs px-2 py-0.5 bg-amber/20 text-amber rounded-full font-bold">DÉMO</span>
                      )}
                    </div>
                    <p className="text-sm text-secondary">{method.description}</p>
                  </div>
                </label>
              ))}
            </div>

            {(paymentMethod === 'cib' || paymentMethod === 'edahabia') && (
              <div className="space-y-4" aria-live="polite">
                <div>
                  <input
                    type="text"
                    placeholder="Numéro de carte (16 chiffres)"
                    className={`w-full p-3 border rounded-xl ${attempted && cardErrors.number ? 'border-red-500' : ''}`}
                    value={cardDetails.number}
                    onChange={(e) => setCardDetails({ ...cardDetails, number: e.target.value.replace(/\D/g, '').slice(0, 16) })}
                  />
                  {attempted && cardErrors.number && <p className="mt-1 text-sm text-red-600">Numéro de carte invalide.</p>}
                </div>
                <div>
                  <input
                    type="text"
                    placeholder="Nom sur la carte"
                    className={`w-full p-3 border rounded-xl ${attempted && cardErrors.name ? 'border-red-500' : ''}`}
                    value={cardDetails.name}
                    onChange={(e) => setCardDetails({ ...cardDetails, name: e.target.value })}
                  />
                  {attempted && cardErrors.name && <p className="mt-1 text-sm text-red-600">Veuillez saisir un nom valide.</p>}
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <input
                      type="text"
                      placeholder="MM/AA"
                      className={`w-full p-3 border rounded-xl ${attempted && cardErrors.expiry ? 'border-red-500' : ''}`}
                      value={cardDetails.expiry}
                      onChange={(e) => setCardDetails({ ...cardDetails, expiry: e.target.value.toUpperCase().replace(/[^0-9/]/g, '').slice(0, 5) })}
                    />
                    {attempted && cardErrors.expiry && <p className="mt-1 text-sm text-red-600">Date d&apos;expiration invalide.</p>}
                  </div>
                  <div>
                    <input
                      type="text"
                      placeholder="CVV"
                      className={`w-full p-3 border rounded-xl ${attempted && cardErrors.cvv ? 'border-red-500' : ''}`}
                      value={cardDetails.cvv}
                      onChange={(e) => setCardDetails({ ...cardDetails, cvv: e.target.value.replace(/\D/g, '').slice(0, 3) })}
                    />
                    {attempted && cardErrors.cvv && <p className="mt-1 text-sm text-red-600">CVV invalide.</p>}
                  </div>
                </div>
              </div>
            )}

            <div className="mt-6">
              <label className="flex items-center">
                <input type="checkbox" checked={acceptTerms} onChange={(e) => setAcceptTerms(e.target.checked)} className="mr-3" />
                <span className="text-sm">J&apos;accepte les <a href="/terms" className="text-royalblue hover:underline">conditions générales</a> et la <a href="/privacy" className="text-royalblue hover:underline">politique de confidentialité</a></span>
              </label>
              {attempted && !acceptTerms && (
                <p className="mt-2 text-sm text-red-600">Vous devez accepter les conditions générales.</p>
              )}
            </div>
          </div>
        </div>

        {/* Cost Breakdown */}
        <div className="md:col-span-1">
          <div className="bg-card p-6 rounded-xl shadow-lg sticky top-4">
            <h3 className="text-xl font-bold text-text mb-6">Détail des Coûts</h3>
            <div className="space-y-3 mb-6">
              <div className="flex justify-between">
                <span className="text-secondary">Transport:</span>
                <div className="text-right">
                  {(() => {
                    const { primary, secondary } = formatDualPrice({ amount: transport?.price || transport?.dailyRate || 0, currency: transport?.currency || 'DZD' }); return (<>
                      <span className="font-bold text-text">{primary}</span>
                      <p className="text-xs text-secondary">{secondary}</p>
                    </>);
                  })()}
                </div>
              </div>
              <div className="flex justify-between">
                <span className="text-secondary">Hébergement:</span>
                <div className="text-right">
                  {(() => {
                    const { primary, secondary } = formatDualPrice({ amount: hotel?.totalPrice || 0, currency: hotel?.currency || 'DZD' }); return (<>
                      <span className="font-bold text-text">{primary}</span>
                      <p className="text-xs text-secondary">{secondary}</p>
                    </>);
                  })()}
                </div>
              </div>
              <div className="flex justify-between">
                <span className="text-secondary">Activités:</span>
                <div className="text-right">
                  {(() => {
                    const { primary, secondary } = formatDualPrice({ amount: activitiesCostDZD, currency: 'DZD' }); return (<>
                      <span className="font-bold text-text">{primary}</span>
                      <p className="text-xs text-secondary">{secondary}</p>
                    </>);
                  })()}
                </div>
              </div>
              <div className="border-t pt-3 flex justify-between">
                <span className="text-secondary">Sous-total:</span>
                <div className="text-right">
                  {(() => {
                    const { primary, secondary } = formatDualPrice({ amount: subtotalDZD, currency: 'DZD' }); return (<>
                      <span className="font-bold text-text">{primary}</span>
                      <p className="text-xs text-secondary">{secondary}</p>
                    </>);
                  })()}
                </div>
              </div>
              <div className="flex justify-between">
                <span className="text-secondary">Taxes (5%):</span>
                <div className="text-right">
                  {(() => {
                    const { primary, secondary } = formatDualPrice({ amount: taxesDZD, currency: 'DZD' }); return (<>
                      <span className="font-bold text-text">{primary}</span>
                      <p className="text-xs text-secondary">{secondary}</p>
                    </>);
                  })()}
                </div>
              </div>
            </div>
            <div className="border-t pt-4 mb-6">
              <div className="flex justify-between items-center">
                <span className="text-xl font-bold text-text">TOTAL:</span>
                <div className="text-right">
                  {(() => {
                    const { primary, secondary } = formatDualPrice({ amount: totalDZD, currency: 'DZD' }); return (<>
                      <span className="text-3xl font-bold text-royalblue">{primary}</span>
                      <p className="text-sm text-secondary mt-1">{secondary}</p>
                    </>);
                  })()}
                </div>
              </div>
            </div>
            <button
              onClick={handlePayment}
              disabled={isProcessing || !canPay}
              className={`w-full py-4 rounded-xl font-bold text-white text-lg shadow-lg transition ${(isProcessing || !canPay) ? 'bg-secondary cursor-not-allowed' : 'bg-royalblue hover:bg-mediterranean'
                }`}
            >
              {isProcessing ? 'Traitement...' : `Confirmer et Payer ${totalDZD.toLocaleString()} DZD`}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile sticky action bar */}
      <div className="md:hidden fixed bottom-0 inset-x-0 bg-card/95 backdrop-blur border-t border-cream/60 p-4 z-40">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-3">
          <div className="text-sm">
            <div className="font-bold text-text">Total: <span className="text-royalblue">{totalDZD.toLocaleString()} DZD</span></div>
            <div className="text-secondary">Paiement: {PAYMENT_METHODS.find(pm => pm.id === paymentMethod)?.name || 'Méthode'}</div>
          </div>
          <button
            onClick={handlePayment}
            disabled={isProcessing || !canPay}
            className={`px-4 py-3 rounded-xl font-bold text-white shadow-lg ${(isProcessing || !canPay) ? 'bg-secondary cursor-not-allowed' : 'bg-royalblue hover:bg-mediterranean'
              }`}
          >
            {isProcessing ? 'Traitement...' : 'Payer'}
          </button>
        </div>
      </div>
    </div>
  );
};

ReviewPayment.propTypes = {
  bookingData: PropTypes.shape({
    trip: PropTypes.object,
    destination: PropTypes.object,
    transport: PropTypes.object,
    hotel: PropTypes.object,
    activities: PropTypes.array
  }).isRequired,
  onEdit: PropTypes.func.isRequired
};

export default ReviewPayment;
