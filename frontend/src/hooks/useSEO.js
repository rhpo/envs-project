import { useEffect } from 'react';

/**
 * Hook pour gérer les métadonnées SEO de manière dynamique
 */
export const useSEO = ({
  title = 'RahimTravel - Voyages authentiques en Algérie',
  description = 'Découvrez les merveilles de l\'Algérie avec RahimTravel. Des destinations uniques, des expériences authentiques.',
  keywords = 'voyage algérie, tourisme algérie, destinations algérie, RahimTravel',
  image = '/images/og-default.jpg',
  url = window.location.href,
  type = 'website'
} = {}) => {
  useEffect(() => {
    // Title
    document.title = title;

    // Meta description
    updateMetaTag('name', 'description', description);
    updateMetaTag('name', 'keywords', keywords);

    // Open Graph
    updateMetaTag('property', 'og:title', title);
    updateMetaTag('property', 'og:description', description);
    updateMetaTag('property', 'og:image', image);
    updateMetaTag('property', 'og:url', url);
    updateMetaTag('property', 'og:type', type);
    updateMetaTag('property', 'og:site_name', 'RahimTravel');
    updateMetaTag('property', 'og:locale', 'fr_DZ');

    // Twitter Card
    updateMetaTag('name', 'twitter:card', 'summary_large_image');
    updateMetaTag('name', 'twitter:title', title);
    updateMetaTag('name', 'twitter:description', description);
    updateMetaTag('name', 'twitter:image', image);

    // Canonical URL
    updateCanonicalLink(url);
  }, [title, description, keywords, image, url, type]);
};

/**
 * Fonction utilitaire pour mettre à jour ou créer une balise meta
 */
const updateMetaTag = (attribute, key, content) => {
  let element = document.querySelector(`meta[${attribute}="${key}"]`);

  if (!element) {
    element = document.createElement('meta');
    element.setAttribute(attribute, key);
    document.head.appendChild(element);
  }

  element.setAttribute('content', content);
};

/**
 * Fonction utilitaire pour mettre à jour le lien canonical
 */
const updateCanonicalLink = (url) => {
  let link = document.querySelector('link[rel="canonical"]');

  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }

  link.setAttribute('href', url);
};

/**
 * Métadonnées SEO prédéfinies par page
 */
export const SEO_PAGES = {
  home: {
    title: 'RahimTravel - Découvrez l\'Algérie Authentique',
    description: 'Voyages organisés et personnalisés à travers l\'Algérie. Explorez le Sahara, les montagnes, les villes historiques et les plages méditerranéennes.',
    keywords: 'voyage algérie, tourisme algérie, sahara, constantine, oran, tamanrasset, RahimTravel',
    type: 'website'
  },
  destinations: {
    title: 'Destinations en Algérie | RahimTravel',
    description: 'Explorez nos destinations en Algérie : Tamanrasset, Constantine, Tlemcen, Béjaïa et bien plus. Des paysages époustouflants vous attendent.',
    keywords: 'destinations algérie, villes algériennes, tourisme algérie, tamanrasset, constantine',
    type: 'website'
  },
  booking: {
    title: 'Réserver votre voyage | RahimTravel',
    description: 'Réservez facilement votre voyage en Algérie. Choisissez votre destination, transport, hébergement et activités en quelques clics.',
    keywords: 'réservation voyage algérie, booking algérie, réserver séjour',
    type: 'website'
  },
  howItWorks: {
    title: 'Comment ça marche | RahimTravel',
    description: 'Découvrez comment réserver votre voyage en Algérie en 4 étapes simples avec RahimTravel.',
    keywords: 'comment réserver, guide réservation, étapes booking',
    type: 'article'
  },
  about: {
    title: 'À propos de RahimTravel | Notre Mission',
    description: 'RahimTravel est une plateforme dédiée à la promotion du tourisme authentique en Algérie. Découvrez notre mission et nos valeurs.',
    keywords: 'à propos RahimTravel, mission RahimTravel, tourisme algérie',
    type: 'website'
  },
  dashboard: {
    title: 'Mon Compte | RahimTravel',
    description: 'Gérez vos réservations, consultez vos voyages passés et planifiez vos prochaines aventures.',
    keywords: 'compte utilisateur, mes réservations, mes voyages',
    type: 'website'
  },
  login: {
    title: 'Connexion | RahimTravel',
    description: 'Connectez-vous à votre compte RahimTravel pour accéder à vos réservations et profiter d\'avantages exclusifs.',
    keywords: 'connexion, login, se connecter',
    type: 'website'
  },
  signup: {
    title: 'Inscription | RahimTravel',
    description: 'Créez votre compte RahimTravel et commencez à explorer les merveilles de l\'Algérie dès aujourd\'hui.',
    keywords: 'inscription, créer compte, s\'inscrire',
    type: 'website'
  },
  faq: {
    title: 'Questions Fréquentes (FAQ) | RahimTravel',
    description: 'Trouvez les réponses à vos questions sur la réservation, le paiement, les voyages et nos destinations en Algérie.',
    keywords: 'faq, questions fréquentes, aide, support, réservation algérie',
    type: 'article'
  },
  contact: {
    title: 'Contactez-Nous | RahimTravel',
    description: 'Une question ? Besoin d\'aide ? Contactez notre équipe RahimTravel par téléphone, email ou formulaire. Réponse sous 24h.',
    keywords: 'contact, support client, aide, assistance, service client',
    type: 'website'
  }
};

/**
 * Générer les métadonnées pour une destination spécifique
 */
export const generateDestinationSEO = (destination) => {
  if (!destination) return SEO_PAGES.destinations;

  return {
    title: `${destination.name} - Voyage en Algérie | RahimTravel`,
    description: destination.description || `Découvrez ${destination.name}, ${destination.region}. ${destination.highlights?.join(', ')}.`,
    keywords: `${destination.name}, voyage ${destination.name}, tourisme ${destination.region}, ${destination.highlights?.join(', ')}`,
    image: destination.image || '/images/og-default.jpg',
    type: 'article'
  };
};
