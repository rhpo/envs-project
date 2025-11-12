import { useState } from 'react';
import { searchHotels, searchFlights, searchActivities, getCacheStats } from '../services/searchService';
import { generateBookingLink, generateExpediaLink, checkAffiliateConfig, trackClick } from '../services/affiliateService';

/**
 * API Test Page
 *
 * Page de test pour vérifier que les APIs fonctionnent correctement.
 * Accessible via /api-test (à ajouter dans App.jsx)
 *
 * À SUPPRIMER en production !
 */
const APITest = () => {
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState(null);
  const config = checkAffiliateConfig();

  // Test 1: Recherche d'hôtels via RapidAPI
  const testHotels = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await searchHotels(
        '-394363',       // Alger (destination ID Booking.com)
        '2025-12-01',    // Check-in
        '2025-12-05',    // Check-out
        2                // 2 adultes
      );
      setResults({ type: 'hotels', data });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Test 2: Recherche de vols via Amadeus
  const testFlights = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await searchFlights(
        'ALG',           // Alger (code IATA)
        'ORN',           // Oran (code IATA)
        '2025-12-01',    // Départ
        '2025-12-05',    // Retour
        1                // 1 adulte
      );
      setResults({ type: 'flights', data });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Test 3: Recherche d'activités via RapidAPI
  const testActivities = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await searchActivities('Alger', 10);
      setResults({ type: 'activities', data });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Test 4: Génération de liens affiliés
  const testAffiliateLinks = () => {
    const bookingLink = generateBookingLink(
      '123456',
      '2025-12-01',
      '2025-12-05'
    );

    const expediaLink = generateExpediaLink(
      '789012',
      '2025-12-01',
      '2025-12-05'
    );

    setResults({
      type: 'affiliate',
      data: {
        booking: bookingLink,
        expedia: expediaLink
      }
    });
  };

  // Test 5: Cache stats
  const testCacheStats = () => {
    const stats = getCacheStats();
    setResults({ type: 'cache', data: stats });
  };

  return (
    <div className="min-h-screen bg-cream py-12">
      <div className="container mx-auto px-4 max-w-4xl">
        <h1 className="text-4xl font-bold text-dune mb-8">🧪 API Test Page</h1>

        {/* Configuration Status */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h2 className="text-2xl font-bold mb-4">Configuration</h2>
          <div className="grid grid-cols-2 gap-4">
            <div className={`p-4 rounded ${config.rapidapi ? 'bg-green-100' : 'bg-red-100'}`}>
              <p className="font-bold">RapidAPI</p>
              <p className="text-sm">{config.rapidapi ? '✅ Configuré' : '❌ Manquant'}</p>
            </div>
            <div className={`p-4 rounded ${config.amadeus ? 'bg-green-100' : 'bg-red-100'}`}>
              <p className="font-bold">Amadeus</p>
              <p className="text-sm">{config.amadeus ? '✅ Configuré' : '❌ Manquant'}</p>
            </div>
            <div className={`p-4 rounded ${config.booking ? 'bg-green-100' : 'bg-yellow-100'}`}>
              <p className="font-bold">Booking.com Affiliate</p>
              <p className="text-sm">{config.booking ? '✅ Configuré' : '⚠️ Optionnel'}</p>
            </div>
            <div className={`p-4 rounded ${config.expedia ? 'bg-green-100' : 'bg-yellow-100'}`}>
              <p className="font-bold">Expedia Affiliate</p>
              <p className="text-sm">{config.expedia ? '✅ Configuré' : '⚠️ Optionnel'}</p>
            </div>
          </div>
        </div>

        {/* Test Buttons */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h2 className="text-2xl font-bold mb-4">Tests</h2>
          <div className="grid grid-cols-2 gap-4">
            <button
              onClick={testHotels}
              disabled={loading || !config.rapidapi}
              className="bg-royalblue text-white py-3 rounded-md hover:bg-royalblue-dark disabled:bg-gray-300 disabled:cursor-not-allowed transition"
            >
              🏨 Test Hotels (RapidAPI)
            </button>

            <button
              onClick={testFlights}
              disabled={loading || !config.amadeus}
              className="bg-terracotta text-white py-3 rounded-md hover:bg-terracotta-dark disabled:bg-gray-300 disabled:cursor-not-allowed transition"
            >
              ✈️ Test Flights (Amadeus)
            </button>

            <button
              onClick={testActivities}
              disabled={loading || !config.rapidapi}
              className="bg-palm text-white py-3 rounded-md hover:bg-palm-dark disabled:bg-gray-300 disabled:cursor-not-allowed transition"
            >
              🎭 Test Activities (RapidAPI)
            </button>

            <button
              onClick={testAffiliateLinks}
              disabled={loading}
              className="bg-sand text-dune py-3 rounded-md hover:bg-sand-dark transition"
            >
              🔗 Test Affiliate Links
            </button>

            <button
              onClick={testCacheStats}
              disabled={loading}
              className="bg-gray-500 text-white py-3 rounded-md hover:bg-gray-600 transition col-span-2"
            >
              📊 Cache Stats
            </button>
          </div>
        </div>

        {/* Loading */}
        {loading && (
          <div className="bg-white rounded-lg shadow-md p-12 text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-oasis mx-auto mb-4"></div>
            <p className="text-dune">Chargement...</p>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-6 py-4 rounded-lg mb-8">
            <p className="font-bold">❌ Erreur</p>
            <p>{error}</p>
          </div>
        )}

        {/* Results */}
        {results && !loading && (
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-2xl font-bold mb-4">Résultats</h2>

            {results.type === 'hotels' && (
              <div>
                <p className="mb-2">
                  <strong>Nombre d&apos;hôtels:</strong> {results.data.result?.length || 0}
                </p>
                {results.data.result?.slice(0, 3).map((hotel, idx) => (
                  <div key={idx} className="border-b py-4">
                    <h3 className="font-bold">{hotel.hotel_name}</h3>
                    <p className="text-sm text-gray-600">Prix min: {hotel.min_total_price} DZD</p>
                    <p className="text-sm text-gray-600">Note: {hotel.review_score}/10</p>
                    <button
                      onClick={() => {
                        const url = generateBookingLink(hotel.hotel_id, '2025-12-01', '2025-12-05');
                        trackClick('booking', hotel.hotel_id, { name: hotel.hotel_name });
                        window.open(url, '_blank');
                      }}
                      className="mt-2 bg-royalblue text-white px-4 py-1 rounded text-sm"
                    >
                      Voir sur Booking.com →
                    </button>
                  </div>
                ))}
              </div>
            )}

            {results.type === 'flights' && (
              <div>
                <p className="mb-2">
                  <strong>Nombre de vols:</strong> {results.data.data?.length || 0}
                </p>
                {results.data.data?.slice(0, 3).map((flight, idx) => (
                  <div key={idx} className="border-b py-4">
                    <p><strong>Prix:</strong> {flight.price.total} {flight.price.currency}</p>
                    <p className="text-sm text-gray-600">
                      Durée: {flight.itineraries[0].duration}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {results.type === 'activities' && (
              <div>
                <p className="mb-2">
                  <strong>Nombre d&apos;activités:</strong> {results.data.activities?.length || 0}
                </p>
                {results.data.activities?.slice(0, 5).map((activity, idx) => (
                  <div key={idx} className="border-b py-4">
                    <h3 className="font-bold">{activity.title}</h3>
                    <p className="text-sm text-gray-600">{activity.description}</p>
                  </div>
                ))}
              </div>
            )}

            {results.type === 'affiliate' && (
              <div className="space-y-4">
                <div>
                  <p className="font-bold mb-2">Booking.com Link:</p>
                  <a
                    href={results.data.booking}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-royalblue hover:underline break-all text-sm"
                  >
                    {results.data.booking}
                  </a>
                </div>
                <div>
                  <p className="font-bold mb-2">Expedia Link:</p>
                  <a
                    href={results.data.expedia}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-royalblue hover:underline break-all text-sm"
                  >
                    {results.data.expedia}
                  </a>
                </div>
              </div>
            )}

            {results.type === 'cache' && (
              <div>
                <p><strong>Cache Size:</strong> {results.data.size} items</p>
                <p className="text-sm text-gray-600 mt-2">Keys:</p>
                <ul className="list-disc list-inside text-sm">
                  {results.data.keys.map((key, idx) => (
                    <li key={idx}>{key}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Raw JSON */}
            <details className="mt-6">
              <summary className="cursor-pointer font-bold">Voir JSON brut</summary>
              <pre className="bg-gray-100 p-4 rounded mt-2 overflow-auto text-xs">
                {JSON.stringify(results.data, null, 2)}
              </pre>
            </details>
          </div>
        )}

        {/* Instructions */}
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 mt-8">
          <h3 className="font-bold text-lg mb-2">📝 Instructions</h3>
          <ol className="list-decimal list-inside space-y-2 text-sm">
            <li>Créez un fichier <code>.env</code> à partir de <code>.env.example</code></li>
            <li>Inscrivez-vous sur RapidAPI et Amadeus (voir AFFILIATE-GUIDE.md)</li>
            <li>Ajoutez vos clés API dans <code>.env</code></li>
            <li>Redémarrez le serveur de développement (<code>npm run dev</code>)</li>
            <li>Testez les boutons ci-dessus</li>
          </ol>
          <p className="mt-4 text-red-600 font-bold">
            ⚠️ Cette page est pour le développement uniquement. Supprimez-la avant la production !
          </p>
        </div>
      </div>
    </div>
  );
};

export default APITest;
