import { useState } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { useSEO, SEO_PAGES } from '../hooks/useSEO';

const FAQ = () => {
  useSEO(SEO_PAGES.faq);
  const [openIndex, setOpenIndex] = useState(null);

  const faqs = [
    {
      category: "Réservation",
      questions: [
        {
          q: "Comment puis-je réserver un voyage ?",
          a: "Sélectionnez votre destination, choisissez vos dates, votre transport, votre hébergement et vos activités. Finalisez ensuite le paiement pour confirmer votre réservation."
        },
        {
          q: "Puis-je modifier ma réservation ?",
          a: "Oui, vous pouvez modifier votre réservation jusqu'à 48h avant la date de départ en contactant notre service client. Des frais de modification peuvent s'appliquer."
        },
        {
          q: "Quelle est la politique d'annulation ?",
          a: "Annulation gratuite jusqu'à 7 jours avant le départ. Entre 7 et 3 jours: 50% de frais. Moins de 3 jours: frais complets."
        }
      ]
    },
    {
      category: "Paiement",
      questions: [
        {
          q: "Quels modes de paiement sont acceptés ?",
          a: "Nous acceptons les cartes CIB, Edahabia, ainsi que le paiement à la réception pour certaines réservations."
        },
        {
          q: "Le paiement en ligne est-il sécurisé ?",
          a: "Oui, toutes les transactions sont sécurisées et cryptées. Nous utilisons les dernières technologies de sécurité pour protéger vos informations."
        },
        {
          q: "Puis-je obtenir une facture ?",
          a: "Oui, une facture détaillée vous est envoyée par email après confirmation de votre paiement. Vous pouvez également la télécharger depuis votre espace personnel."
        }
      ]
    },
    {
      category: "Voyage",
      questions: [
        {
          q: "Quels documents dois-je emporter ?",
          a: "Carte d'identité nationale obligatoire. Pour certaines destinations du Sud, un permis de circuler peut être nécessaire (nous vous assisterons dans les démarches)."
        },
        {
          q: "Y a-t-il des restrictions sanitaires ?",
          a: "Consultez les recommandations sanitaires avant votre départ. Certaines destinations nécessitent des vaccinations spécifiques."
        },
        {
          q: "Que faire en cas d'urgence pendant le voyage ?",
          a: "Contactez immédiatement notre ligne d'urgence 24/7 au +213 550 123 456. Tous les détails de contact sont dans votre confirmation de réservation."
        }
      ]
    },
    {
      category: "Destinations",
      questions: [
        {
          q: "Quelle est la meilleure période pour visiter le Sahara ?",
          a: "L'hiver (novembre à mars) est idéal pour visiter le Sahara avec des températures agréables entre 15-25°C le jour."
        },
        {
          q: "Les sites touristiques sont-ils accessibles toute l'année ?",
          a: "La plupart des sites sont accessibles toute l'année. Certains parcs nationaux peuvent avoir des restrictions saisonnières."
        },
        {
          q: "Proposez-vous des guides touristiques ?",
          a: "Oui, des guides locaux agréés sont disponibles pour toutes nos destinations. Vous pouvez ajouter cette option lors de la réservation."
        }
      ]
    },
    {
      category: "Support",
      questions: [
        {
          q: "Comment contacter le service client ?",
          a: "Par téléphone: +213 550 123 456, par email: contact@RahimTravel-algerie.dz, ou via notre formulaire de contact. Horaires: 8h-20h, 7j/7."
        },
        {
          q: "Délai de réponse du service client ?",
          a: "Nous nous engageons à répondre sous 24h maximum pour les emails, et immédiatement par téléphone pendant nos heures d'ouverture."
        },
        {
          q: "Proposez-vous une assistance sur place ?",
          a: "Oui, nous avons des partenaires locaux dans toutes nos destinations pour vous assister en cas de besoin."
        }
      ]
    }
  ];

  const toggleQuestion = (index) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  let questionIndex = 0;

  return (
    <div className="bg-cream min-h-screen">
      <Navbar />

      <div className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="text-center mb-12">
            <h1 className="text-5xl font-bold text-royalblue mb-4">Questions Fréquentes</h1>
            <p className="text-xl text-secondary">Trouvez rapidement des réponses à vos questions</p>
          </div>

          {/* Search hint */}
          <div className="bg-card p-6 rounded-xl shadow-lg mb-8 text-center">
            <p className="text-text mb-2">Vous ne trouvez pas votre réponse ?</p>
            <a href="/contact" className="text-royalblue hover:text-mediterranean font-bold">
              Contactez-nous directement →
            </a>
          </div>

          {/* FAQ Categories */}
          <div className="space-y-8">
            {faqs.map((category, catIdx) => (
              <div key={catIdx} className="bg-card p-6 rounded-xl shadow-lg">
                <h2 className="text-2xl font-bold text-royalblue mb-4">{category.category}</h2>
                <div className="space-y-3">
                  {category.questions.map((faq) => {
                    const currentIndex = questionIndex++;
                    return (
                      <div key={currentIndex} className="border-b border-section last:border-0 pb-3 last:pb-0">
                        <button
                          onClick={() => toggleQuestion(currentIndex)}
                          className="w-full text-left flex justify-between items-center py-2 hover:text-royalblue transition"
                        >
                          <span className="font-bold text-text pr-4">{faq.q}</span>
                          <span className="text-2xl text-royalblue flex-shrink-0">
                            {openIndex === currentIndex ? '−' : '+'}
                          </span>
                        </button>
                        {openIndex === currentIndex && (
                          <div className="mt-2 text-secondary pl-4 pr-8 pb-2">
                            {faq.a}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {/* Contact CTA */}
          <div className="mt-12 bg-gradient-to-br from-oasis to-mediterranean p-8 rounded-xl shadow-lg text-center text-white">
            <h3 className="text-2xl font-bold mb-4">Encore des questions ?</h3>
            <p className="mb-6">Notre équipe est là pour vous aider</p>
            <div className="flex flex-wrap justify-center gap-4">
              <a href="/contact" className="bg-white text-royalblue px-6 py-3 rounded-xl hover:bg-cream transition font-bold">
                Formulaire de Contact
              </a>
              <a href="tel:+213550123456" className="bg-white text-royalblue px-6 py-3 rounded-xl hover:bg-cream transition font-bold">
                📞 +213 550 123 456
              </a>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default FAQ;
