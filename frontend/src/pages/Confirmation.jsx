
import { useLocation, Link, Navigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const Confirmation = () => {
  const location = useLocation();

  // Vérifier si on a les données de réservation
  if (!location.state?.bookingData) {
    return <Navigate to="/booking" replace />;
  }

  const bookingData = location.state.bookingData;
  const { destination, transport, hotel, activities, total, bookingRef } = bookingData;

  return (
    <div className="bg-cream min-h-screen">
      <Navbar />

      <div className="container mx-auto px-4 py-12">
        <div className="max-w-3xl mx-auto">
          {/* Success Message */}
          <div className="bg-card p-12 rounded-xl shadow-lg text-center mb-8">
            <div className="text-6xl text-royalblue mb-4">✓</div>
            <h1 className="text-4xl font-bold text-royalblue mb-2">Réservation Confirmée !</h1>
            <p className="text-xl text-secondary mb-6">Votre aventure commence bientôt</p>

            {/* Booking Reference */}
            <div className="bg-gradient-to-br from-sahara to-oasis text-white p-6 rounded-xl inline-block">
              <p className="text-sm mb-2">Référence de Réservation</p>
              <p className="text-3xl font-bold">{bookingRef}</p>
            </div>
          </div>

          {/* Booking Details */}
          <div className="bg-card p-8 rounded-xl shadow-lg mb-8">
            <h2 className="text-2xl font-bold text-text mb-6">Détails de la Réservation</h2>

            <div className="space-y-6">
              {/* Destination */}
              <div>
                <h3 className="font-bold text-royalblue mb-2">Destination</h3>
                <p className="text-text text-xl">{destination?.name}</p>
              </div>

              {/* Transport */}
              <div>
                <h3 className="font-bold text-royalblue mb-2">Transport</h3>
                <p className="text-text">{transport?.type} - {transport?.company}</p>
                {transport?.route && <p className="text-secondary">{transport?.route}</p>}
                {transport?.departureDate && (
                  <p className="text-secondary">Départ: {transport?.departureDate} | Retour: {transport?.returnDate}</p>
                )}
              </div>

              {/* Hotel */}
              <div>
                <h3 className="font-bold text-royalblue mb-2">Hébergement</h3>
                <div className="flex items-center gap-2 mb-1">
                  <p className="text-text">{hotel?.name}</p>
                  <div className="flex gap-0.5">
                    {hotel?.star && [...Array(hotel.star)].map((_, i) => (
                      <span key={i} className="icon-star text-amber text-sm"></span>
                    ))}
                  </div>
                </div>
                <p className="text-secondary">{hotel?.checkIn} → {hotel?.checkOut} ({hotel?.nights} nuit(s))</p>
              </div>

              {/* Activities */}
              {activities && activities.length > 0 && (
                <div>
                  <h3 className="font-bold text-royalblue mb-2">Activités ({activities.length})</h3>
                  <ul className="list-disc list-inside space-y-1">
                    {activities.map(activity => (
                      <li key={activity.id} className="text-text">{activity.name}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Total */}
              <div className="border-t pt-4">
                <div className="flex justify-between items-center">
                  <span className="text-xl font-bold text-text">Montant Total Payé:</span>
                  <span className="text-3xl font-bold text-royalblue">{total?.toLocaleString()} DZD</span>
                </div>
              </div>
            </div>
          </div>

          {/* Next Steps */}
          <div className="bg-section p-8 rounded-xl shadow-lg mb-8">
            <h2 className="text-2xl font-bold text-text mb-4">Prochaines Étapes</h2>
            <ul className="space-y-3">
              <li className="flex items-start">
                <span className="text-royalblue mr-3 text-xl">✓</span>
                <span className="text-secondary">Vous recevrez un email de confirmation à l&apos;adresse enregistrée</span>
              </li>
              <li className="flex items-start">
                <span className="text-royalblue mr-3 text-xl">✓</span>
                <span className="text-secondary">Vérifiez les détails 48h avant le départ</span>
              </li>
              <li className="flex items-start">
                <span className="text-royalblue mr-3 text-xl">✓</span>
                <span className="text-secondary">Notre équipe vous contactera si nécessaire</span>
              </li>
            </ul>
          </div>

          {/* Actions */}
          {/* Actions */}
          <div className="grid md:grid-cols-3 gap-4 mb-8 no-print">
            <button onClick={() => window.print()} className="bg-royalblue text-white py-3 rounded-xl hover:bg-mediterranean transition shadow-lg font-bold">
              Télécharger PDF
            </button>
            <button className="bg-mediterranean text-white py-3 rounded-xl hover:bg-royalblue transition shadow-lg font-bold">
              Envoyer par Email
            </button>
            <Link to="/dashboard" className="bg-secondary text-white py-3 rounded-xl hover:bg-text transition shadow-lg font-bold text-center">
              Mon Dashboard
            </Link>
          </div>

          {/* Support Contact */}
          <div className="bg-card p-6 rounded-xl shadow-lg text-center">
            <p className="text-secondary mb-2">Besoin d&apos;aide ?</p>
            <p className="text-text font-bold">Contact: +213 550 123 456</p>
            <p className="text-text">Email: contact@RahimTravel-algerie.dz</p>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default Confirmation;
