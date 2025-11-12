
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const About = () => {
  return (
    <div className="bg-cream min-h-screen">
      <Navbar />

      <div className="container mx-auto px-4 py-12">
        {/* Hero */}
        <div className="bg-gradient-to-br from-sahara to-oasis text-white p-12 rounded-xl shadow-lg text-center mb-12">
          <h1 className="text-5xl font-bold mb-4">À Propos de RahimTravel</h1>
          <p className="text-2xl">&ldquo;Take your trips to another level&rdquo;</p>
        </div>

        {/* Mission */}
        <div className="max-w-4xl mx-auto mb-12">
          <div className="bg-card p-8 rounded-xl shadow-lg">
            <h2 className="text-3xl font-bold text-royalblue mb-6">Notre Mission</h2>
            <p className="text-lg text-text mb-4">
              RahimTravel est né d&apos;une passion pour l&apos;Algérie et d&apos;une volonté de promouvoir le tourisme local. Notre mission est de rendre accessible à tous les Algériens la découverte des trésors cachés de leur propre pays.
            </p>
            <p className="text-lg text-text">
              Nous croyons que chaque coin de l&apos;Algérie a une histoire à raconter, une beauté à révéler, et une expérience authentique à offrir. RahimTravel connecte les voyageurs avec ces expériences inoubliables.
            </p>
          </div>
        </div>

        {/* Values */}
        <div className="mb-12">
          <h2 className="text-3xl font-bold text-royalblue text-center mb-8">Nos Valeurs</h2>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="bg-card p-8 rounded-xl shadow-lg text-center">
              <div className="text-5xl mb-4">🏔️</div>
              <h3 className="text-xl font-bold text-text mb-3">Authenticité</h3>
              <p className="text-secondary">Nous privilégions les expériences authentiques, les guides locaux, et le respect des cultures et traditions algériennes.</p>
            </div>
            <div className="bg-card p-8 rounded-xl shadow-lg text-center">
              <div className="text-5xl mb-4">🧭</div>
              <h3 className="text-xl font-bold text-text mb-3">Aventure</h3>
              <p className="text-secondary">Du Sahara aux montagnes, de la côte aux oasis, nous encourageons l&apos;esprit d&apos;aventure et la découverte.</p>
            </div>
            <div className="bg-card p-8 rounded-xl shadow-lg text-center">
              <div className="text-5xl mb-4">🤝</div>
              <h3 className="text-xl font-bold text-text mb-3">Engagement Local</h3>
              <p className="text-secondary">Nous travaillons avec des partenaires locaux pour soutenir l&apos;économie des régions que nous explorons.</p>
            </div>
          </div>
        </div>

        {/* Why Choose Us */}
        <div className="max-w-4xl mx-auto mb-12">
          <div className="bg-section p-8 rounded-xl shadow-lg">
            <h2 className="text-3xl font-bold text-royalblue mb-6">Pourquoi Voyager avec RahimTravel ?</h2>
            <div className="grid md:grid-cols-2 gap-6">
              <div className="flex items-start">
                <span className="text-royalblue text-2xl mr-3">✓</span>
                <div>
                  <h3 className="font-bold text-text mb-1">Prix Locaux Transparents</h3>
                  <p className="text-secondary">Tarifs algériens compétitifs, sans frais cachés ni surcharges</p>
                </div>
              </div>
              <div className="flex items-start">
                <span className="text-royalblue text-2xl mr-3">✓</span>
                <div>
                  <h3 className="font-bold text-text mb-1">Guides Experts Locaux</h3>
                  <p className="text-secondary">Guides passionnés qui connaissent chaque recoin de leur région</p>
                </div>
              </div>
              <div className="flex items-start">
                <span className="text-royalblue text-2xl mr-3">✓</span>
                <div>
                  <h3 className="font-bold text-text mb-1">Réservation Simplifiée</h3>
                  <p className="text-secondary">Plateforme intuitive en français et arabe, réservation en 4 étapes</p>
                </div>
              </div>
              <div className="flex items-start">
                <span className="text-royalblue text-2xl mr-3">✓</span>
                <div>
                  <h3 className="font-bold text-text mb-1">Support Client Réactif</h3>
                  <p className="text-secondary">Équipe disponible pour vous accompagner avant, pendant et après votre voyage</p>
                </div>
              </div>
              <div className="flex items-start">
                <span className="text-royalblue text-2xl mr-3">✓</span>
                <div>
                  <h3 className="font-bold text-text mb-1">Expériences Personnalisées</h3>
                  <p className="text-secondary">Créez votre itinéraire sur mesure selon vos envies et votre budget</p>
                </div>
              </div>
              <div className="flex items-start">
                <span className="text-royalblue text-2xl mr-3">✓</span>
                <div>
                  <h3 className="font-bold text-text mb-1">Tourisme Durable</h3>
                  <p className="text-secondary">Engagement pour un tourisme respectueux de l&apos;environnement et des communautés</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Contact */}
        <div className="max-w-2xl mx-auto bg-card p-8 rounded-xl shadow-lg text-center">
          <h2 className="text-3xl font-bold text-royalblue mb-6">Contactez-Nous</h2>
          <div className="space-y-4">
            <div>
              <p className="text-secondary">Email</p>
              <p className="text-text font-bold text-lg">contact@RahimTravel-algerie.dz</p>
            </div>
            <div>
              <p className="text-secondary">Téléphone</p>
              <p className="text-text font-bold text-lg">+213 550 123 456</p>
            </div>
            <div>
              <p className="text-secondary">Horaires</p>
              <p className="text-text">Lundi - Vendredi: 9h00 - 18h00</p>
              <p className="text-text">Samedi: 9h00 - 13h00</p>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default About;
