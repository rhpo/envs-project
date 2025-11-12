# Frontend - RahimTravel

Application React (Vite) pour la réservation de voyages en Algérie.

- Framework : React + Vite
- Style : Tailwind CSS (palette personnalisée)
- Internationalisation : Français (par défaut), Arabe (toggle, RTL)
- Routing : React Router
- Responsive, accessible, mobile-first

## Démarrage

```bash
cd frontend
npm install
npm run dev
```

## Intégrations de recherche en direct

Le frontend peut interroger directement des APIs tierces pour proposer des résultats en temps réel :

- Booking.com (via RapidAPI) pour résoudre les `dest_id` des villes
- Amadeus for Developers pour les offres de vols

Variables d’environnement requises (voir `.env.example`) :

```
VITE_RAPIDAPI_KEY=
VITE_AMADEUS_KEY=
VITE_AMADEUS_SECRET=
```

Copiez `.env.example` en `.env` et remplissez vos clés.

## Structure prévue
- pages/
- components/
- assets/
- i18n/
- styles/

Voir le dossier racine pour la documentation complète.
