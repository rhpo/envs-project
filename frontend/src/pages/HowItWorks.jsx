
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const HowItWorks = () => {
  return (
    <div className="bg-cream min-h-screen">
      <Navbar />

      <div className="container mx-auto px-4 py-12">
        <h1 className="text-5xl font-bold text-royalblue text-center mb-4">Comment Ça Marche</h1>
        <p className="text-xl text-secondary text-center mb-12">Réservez votre voyage en 4 étapes simples</p>

        {/* Steps */}
        <div className="max-w-4xl mx-auto space-y-8 mb-12">
          <div className="bg-card p-8 rounded-xl shadow-lg flex items-start">
            <div className="w-16 h-16 bg-royalblue text-white rounded-full flex items-center justify-center text-2xl font-bold mr-6 flex-shrink-0">
              1
            </div>
            <div>
              <h2 className="text-2xl font-bold text-text mb-3">Choisissez Votre Destination</h2>
              <p className="text-secondary mb-3">Explorez plus de 20 destinations à travers l&apos;Algérie. Utilisez nos filtres pour trouver la destination parfaite selon la région, la saison, ou vos activités préférées.</p>
              <ul className="list-disc list-inside text-secondary space-y-1">
                <li>Côte méditerranéenne pour les plages</li>
                <li>Sahara pour l&apos;aventure désertique</li>
                <li>Montagnes pour la randonnée et la nature</li>
              </ul>
            </div>
          </div>

          <div className="bg-card p-8 rounded-xl shadow-lg flex items-start">
            <div className="w-16 h-16 bg-royalblue text-white rounded-full flex items-center justify-center text-2xl font-bold mr-6 flex-shrink-0">
              2
            </div>
            <div>
              <h2 className="text-2xl font-bold text-text mb-3">Réservez Votre Transport</h2>
              <p className="text-secondary mb-3">Sélectionnez votre moyen de transport parmi nos options variées et à prix locaux.</p>
              <ul className="list-disc list-inside text-secondary space-y-1">
                <li>Avion: vols Air Algérie, rapides et confortables</li>
                <li>Bus: SNTR et compagnies privées</li>
                <li>Train: SNTF pour les trajets pittoresques</li>
                <li>Voiture: location avec ou sans chauffeur</li>
              </ul>
            </div>
          </div>

          <div className="bg-card p-8 rounded-xl shadow-lg flex items-start">
            <div className="w-16 h-16 bg-royalblue text-white rounded-full flex items-center justify-center text-2xl font-bold mr-6 flex-shrink-0">
              3
            </div>
            <div>
              <h2 className="text-2xl font-bold text-text mb-3">Choisissez Votre Hébergement</h2>
              <p className="text-secondary mb-3">Trouvez l&apos;hôtel qui correspond à votre budget et vos besoins.</p>
              <ul className="list-disc list-inside text-secondary space-y-1">
                <li>Budget: auberges et petits hôtels (3 000 - 6 000 DZD/nuit)</li>
                <li>Milieu de gamme: hôtels 3 étoiles (8 000 - 15 000 DZD/nuit)</li>
                <li>Luxe: hôtels 4-5 étoiles (20 000+ DZD/nuit)</li>
              </ul>
            </div>
          </div>

          <div className="bg-card p-8 rounded-xl shadow-lg flex items-start">
            <div className="w-16 h-16 bg-royalblue text-white rounded-full flex items-center justify-center text-2xl font-bold mr-6 flex-shrink-0">
              4
            </div>
            <div>
              <h2 className="text-2xl font-bold text-text mb-3">Planifiez Vos Activités</h2>
              <p className="text-secondary mb-3">Personnalisez votre voyage avec des activités authentiques et des expériences locales.</p>
              <ul className="list-disc list-inside text-secondary space-y-1">
                <li>Aventure: trekking, sports nautiques, 4x4 désertique</li>
                <li>Culture: visites guidées, musées, sites UNESCO</li>
                <li>Nature: randonnées, parcs nationaux, observation</li>
                <li>Gastronomie: cours de cuisine, food tours</li>
                <li>Détente: spa, plages, relaxation</li>
              </ul>
            </div>
          </div>

          <div className="bg-gradient-to-br from-sahara to-oasis p-8 rounded-xl shadow-lg text-white">
            <div className="flex items-center mb-4">
              <div className="w-16 h-16 bg-white text-royalblue rounded-full flex items-center justify-center text-2xl font-bold mr-6 flex-shrink-0">
                ✓
              </div>
              <h2 className="text-2xl font-bold">Confirmez et Payez</h2>
            </div>
            <p className="mb-3">Vérifiez votre récapitulatif, choisissez votre méthode de paiement (CIB, Edahabia, ou paiement à la réception), et confirmez votre réservation.</p>
            <p className="font-bold">Vous recevrez immédiatement votre confirmation par email avec tous les détails de votre voyage!</p>
          </div>
        </div>

        {/* FAQ Section */}
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-royalblue text-center mb-8">Questions Fréquentes</h2>
          <div className="space-y-4">
            <div className="bg-card p-6 rounded-xl shadow">
              <h3 className="font-bold text-text mb-2">Puis-je modifier ma réservation ?</h3>
              <p className="text-secondary">Oui, vous pouvez modifier votre réservation jusqu&apos;à 48h avant le départ depuis votre tableau de bord.</p>
            </div>
            <div className="bg-card p-6 rounded-xl shadow">
              <h3 className="font-bold text-text mb-2">Quels sont les moyens de paiement acceptés ?</h3>
              <p className="text-secondary">Nous acceptons les cartes CIB, Edahabia, et le paiement en espèces à la réception pour certains services.</p>
            </div>
            <div className="bg-card p-6 rounded-xl shadow">
              <h3 className="font-bold text-text mb-2">Les prix incluent-ils les taxes ?</h3>
              <p className="text-secondary">Les taxes de 5% sont ajoutées au moment du paiement final. Le prix total est clairement indiqué avant confirmation.</p>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default HowItWorks;
