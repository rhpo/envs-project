import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { useSEO } from '../hooks/useSEO';
import { API_CONFIG, STORAGE_KEYS } from '../utils/constants';
import { showError, showInfo, showSuccess } from '../utils/toast';

const BookingDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [booking, setBooking] = useState(null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isDownloading, setIsDownloading] = useState(false);

  useSEO({
    title: `Réservation ${id} - RahimTravel`,
    description: 'Détails de votre réservation',
    path: `/booking/${id}`
  });

  useEffect(() => {
    const fetchBookingDetails = async () => {
      try {
        setLoading(true);
        setError(null);

  const token = localStorage.getItem(STORAGE_KEYS.TOKEN);
        const userData = localStorage.getItem(STORAGE_KEYS.user);

        if (!token) {
          navigate('/login');
          return;
        }

        if (userData) {
          setUser(JSON.parse(userData));
        }

  const response = await fetch(`${API_CONFIG.BASE_URL}/api/bookings/${id}`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });

        if (!response.ok) {
          if (response.status === 404) {
            throw new Error('Réservation non trouvée');
          }
          throw new Error('Erreur lors du chargement de la réservation');
        }

        const data = await response.json();
        setBooking(data.data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchBookingDetails();
  }, [id, navigate]);

  const handleDownloadPDF = async () => {
    if (!booking || !user) return;

    setIsDownloading(true);
    try {
      // Lazy load PDF generator only when needed (585kB)
      const { generateBookingPDF } = await import('../utils/pdfGenerator');
      generateBookingPDF(booking, user);
      showSuccess('PDF téléchargé avec succès !');
    } catch (error) {
      showError('Erreur lors de la génération du PDF');
    } finally {
      setIsDownloading(false);
    }
  };

  const handleReview = () => {
    showInfo('Le système d\'avis sera bientôt disponible !');
  };

  const handleCancel = async () => {
    if (!confirm('Êtes-vous sûr de vouloir annuler cette réservation ?')) {
      return;
    }

    try {
  const token = localStorage.getItem(STORAGE_KEYS.TOKEN);
  const response = await fetch(`${API_CONFIG.BASE_URL}/api/bookings/${id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ status: 'cancelled' })
      });

      if (!response.ok) {
        throw new Error('Erreur lors de l\'annulation');
      }

      showSuccess('Réservation annulée avec succès');
      setTimeout(() => navigate('/dashboard'), 1500);
    } catch (error) {
      showError('Erreur lors de l\'annulation de la réservation');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-gray-50">
        <Navbar />
        <div className="flex-grow flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Chargement des détails...</p>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex flex-col bg-gray-50">
        <Navbar />
        <div className="flex-grow flex items-center justify-center">
          <div className="text-center max-w-md mx-auto px-4">
            <div className="text-red-600 text-6xl mb-4">⚠️</div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Erreur</h2>
            <p className="text-gray-600 mb-6">{error}</p>
            <Link
              to="/dashboard"
              className="inline-block bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition"
            >
              Retour au dashboard
            </Link>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (!booking) {
    return null;
  }

  const startDate = new Date(booking.trip.startDate).toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric'
  });

  const endDate = new Date(booking.trip.endDate).toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric'
  });

  const bookingDate = new Date(booking.createdAt).toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

  const transportTypes = {
    flight: { icon: '✈️', label: 'Vol' },
    train: { icon: '🚆', label: 'Train' },
    bus: { icon: '🚌', label: 'Bus' },
    car: { icon: '🚗', label: 'Voiture' },
    ferry: { icon: '⛴️', label: 'Ferry' }
  };

  const statusColors = {
    pending: 'bg-yellow-100 text-yellow-800',
    confirmed: 'bg-green-100 text-green-800',
    cancelled: 'bg-red-100 text-red-800',
    completed: 'bg-blue-100 text-blue-800'
  };

  const statusLabels = {
    pending: 'En attente',
    confirmed: 'Confirmée',
    cancelled: 'Annulée',
    completed: 'Terminée'
  };

  const paymentStatusColors = {
    pending: 'bg-yellow-100 text-yellow-800',
    completed: 'bg-green-100 text-green-800',
    failed: 'bg-red-100 text-red-800',
    cancelled: 'bg-gray-100 text-gray-800'
  };

  const paymentStatusLabels = {
    pending: 'En attente',
    completed: 'Payé',
    failed: 'Échoué',
    cancelled: 'Annulé'
  };

  const isUpcoming = new Date(booking.trip.startDate) > new Date();
  const isPast = new Date(booking.trip.endDate) < new Date();
  const canCancel = isUpcoming && booking.status !== 'cancelled' && booking.status !== 'completed';

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />

      <main className="flex-grow container mx-auto px-4 py-8 max-w-4xl">
        {/* Header */}
        <div className="mb-6">
          <Link to="/dashboard" className="text-blue-600 hover:text-blue-700 flex items-center mb-4">
            <span className="mr-2">←</span> Retour au dashboard
          </Link>

          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between">
              <div>
                <h1 className="text-3xl font-bold text-gray-900 mb-2">
                  Détails de la réservation
                </h1>
                <p className="text-gray-600">Référence: <span className="font-mono font-semibold">{booking.bookingRef}</span></p>
                <p className="text-sm text-gray-500 mt-1">Réservé le {bookingDate}</p>
              </div>

              <div className="mt-4 md:mt-0 flex flex-col gap-2">
                <span className={`px-4 py-2 rounded-full text-sm font-semibold text-center ${statusColors[booking.status]}`}>
                  {statusLabels[booking.status]}
                </span>
                <span className={`px-4 py-2 rounded-full text-sm font-semibold text-center ${paymentStatusColors[booking.payment.status]}`}>
                  {paymentStatusLabels[booking.payment.status]}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Actions rapides */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Actions</h2>
          <div className="flex flex-wrap gap-3">
            <button
              onClick={handleDownloadPDF}
              disabled={isDownloading}
              className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
            >
              <span className="mr-2">📄</span>
              {isDownloading ? 'Génération...' : 'Télécharger PDF'}
            </button>

            {isPast && (
              <button
                onClick={handleReview}
                className="bg-yellow-500 text-white px-6 py-3 rounded-lg hover:bg-yellow-600 transition flex items-center"
              >
                <span className="mr-2">⭐</span>
                Laisser un avis
              </button>
            )}

            {canCancel && (
              <button
                onClick={handleCancel}
                className="bg-red-600 text-white px-6 py-3 rounded-lg hover:bg-red-700 transition flex items-center"
              >
                <span className="mr-2">❌</span>
                Annuler
              </button>
            )}
          </div>
        </div>

        {/* Détails du voyage */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">📍 Destination</h2>
          <div className="space-y-3">
            <div>
              <h3 className="text-2xl font-bold text-blue-600">{booking.destination.name}</h3>
              {booking.destination.region && (
                <p className="text-gray-600">{booking.destination.region}</p>
              )}
            </div>

            <div className="grid md:grid-cols-2 gap-4 pt-4 border-t">
              <div>
                <p className="text-sm text-gray-500">Date de départ</p>
                <p className="font-semibold">{startDate}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Date de retour</p>
                <p className="font-semibold">{endDate}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Voyageurs</p>
                <p className="font-semibold">
                  {booking.trip.adults} adulte(s)
                  {booking.trip.children > 0 && ` + ${booking.trip.children} enfant(s)`}
                </p>
              </div>
              {booking.trip.departureCity && (
                <div>
                  <p className="text-sm text-gray-500">Ville de départ</p>
                  <p className="font-semibold">{booking.trip.departureCity}</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Transport */}
        {booking.transport && (
          <div className="bg-white rounded-lg shadow-md p-6 mb-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
              <span className="mr-2">{transportTypes[booking.transport.type]?.icon || '🚗'}</span>
              Transport - {transportTypes[booking.transport.type]?.label || booking.transport.type}
            </h2>

            <div className="space-y-3">
              {booking.transport.company && (
                <div>
                  <p className="text-sm text-gray-500">Compagnie</p>
                  <p className="font-semibold">{booking.transport.company}</p>
                </div>
              )}

              {booking.transport.route && (
                <div>
                  <p className="text-sm text-gray-500">Itinéraire</p>
                  <p className="font-semibold">{booking.transport.route}</p>
                </div>
              )}

              {booking.transport.flightNumber && (
                <div>
                  <p className="text-sm text-gray-500">Numéro de vol</p>
                  <p className="font-semibold">{booking.transport.flightNumber}</p>
                </div>
              )}

              <div className="pt-3 border-t">
                <p className="text-lg font-bold text-blue-600">
                  {booking.transport.price?.toLocaleString('fr-FR')} {booking.transport.currency}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Hébergement */}
        {booking.hotel && (
          <div className="bg-white rounded-lg shadow-md p-6 mb-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
              <span className="mr-2">🏨</span>
              Hébergement
            </h2>

            <div className="space-y-3">
              <div>
                <h3 className="text-xl font-bold text-gray-900 flex items-center">
                  {booking.hotel.name}
                  {booking.hotel.star && (
                    <span className="ml-2 text-yellow-500">{'★'.repeat(booking.hotel.star)}</span>
                  )}
                </h3>
                {booking.hotel.address && (
                  <p className="text-sm text-gray-600 mt-1">{booking.hotel.address}</p>
                )}
              </div>

              <div className="grid md:grid-cols-3 gap-4 pt-3 border-t">
                <div>
                  <p className="text-sm text-gray-500">Check-in</p>
                  <p className="font-semibold">
                    {new Date(booking.hotel.checkIn).toLocaleDateString('fr-FR')}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Check-out</p>
                  <p className="font-semibold">
                    {new Date(booking.hotel.checkOut).toLocaleDateString('fr-FR')}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Durée</p>
                  <p className="font-semibold">{booking.hotel.nights} nuit(s)</p>
                </div>
              </div>

              {booking.hotel.roomType && (
                <div>
                  <p className="text-sm text-gray-500">Type de chambre</p>
                  <p className="font-semibold">{booking.hotel.roomType}</p>
                </div>
              )}

              <div className="pt-3 border-t">
                <p className="text-lg font-bold text-blue-600">
                  {booking.hotel.totalPrice?.toLocaleString('fr-FR')} {booking.hotel.currency}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Activités */}
        {booking.activities && booking.activities.length > 0 && (
          <div className="bg-white rounded-lg shadow-md p-6 mb-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
              <span className="mr-2">🎯</span>
              Activités ({booking.activities.length})
            </h2>

            <div className="space-y-3">
              {booking.activities.map((activity, index) => (
                <div key={index} className="border-b last:border-b-0 pb-3 last:pb-0">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-semibold text-gray-900">{activity.name}</p>
                      {activity.description && (
                        <p className="text-sm text-gray-600 mt-1">{activity.description}</p>
                      )}
                      {activity.duration && (
                        <p className="text-sm text-gray-500 mt-1">⏱️ {activity.duration}</p>
                      )}
                    </div>
                    {activity.price && (
                      <p className="font-semibold text-blue-600 whitespace-nowrap ml-4">
                        {activity.price.toLocaleString('fr-FR')} {activity.currency}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Récapitulatif financier */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">💰 Récapitulatif financier</h2>

          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-600">Transport</span>
              <span className="font-semibold">
                {booking.costs.transport?.toLocaleString('fr-FR')} {booking.costs.currency}
              </span>
            </div>

            <div className="flex justify-between">
              <span className="text-gray-600">Hébergement</span>
              <span className="font-semibold">
                {booking.costs.hotel?.toLocaleString('fr-FR')} {booking.costs.currency}
              </span>
            </div>

            <div className="flex justify-between">
              <span className="text-gray-600">Activités</span>
              <span className="font-semibold">
                {booking.costs.activities?.toLocaleString('fr-FR')} {booking.costs.currency}
              </span>
            </div>

            {booking.costs.taxes > 0 && (
              <div className="flex justify-between">
                <span className="text-gray-600">Taxes & frais</span>
                <span className="font-semibold">
                  {booking.costs.taxes?.toLocaleString('fr-FR')} {booking.costs.currency}
                </span>
              </div>
            )}

            <div className="pt-3 border-t-2 border-gray-300">
              <div className="flex justify-between items-center">
                <span className="text-xl font-bold text-gray-900">TOTAL</span>
                <span className="text-2xl font-bold text-blue-600">
                  {booking.costs.total?.toLocaleString('fr-FR')} {booking.costs.currency}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Notes */}
        {booking.notes && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-2 flex items-center">
              <span className="mr-2">📝</span>
              Notes
            </h3>
            <p className="text-gray-700">{booking.notes}</p>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default BookingDetail;
