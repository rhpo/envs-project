/*
  Seed script for importing mock data into MongoDB.
  Usage:
    - Import data:  node src/utils/seedData.js --import
    - Reset (clear) DB: node src/utils/seedData.js --reset
*/

require('dotenv').config();
const path = require('path');
const fs = require('fs');

const connectDB = require('../config/db');
const { Destination, Hotel, Activity, Transport, User } = require('../models');

// Resolve mock-data paths from repo root
const rootDir = path.resolve(__dirname, '../../../');
const dataPath = (name) => path.join(rootDir, 'mock-data', name);

// Helpers
const ensureMinLength = (text, min = 50) => {
  if (!text) return '';
  if (text.length >= min) return text;
  return `${text} — Informations complémentaires: découvrez les lieux incontournables, la culture locale, et les meilleures périodes pour visiter.`;
};

const mapRegion = (region) => {
  switch ((region || '').toLowerCase()) {
    case 'north coast':
      return 'Nord';
    case 'sahara & south':
      return 'Sud';
    case 'interior & mountains':
      return 'Hauts Plateaux';
    default:
      return 'Nord';
  }
};

const mapTemps = (avg) => {
  // avg keys are in French in mock-data
  return {
    spring: `${avg?.printemps ?? ''}°C`,
    summer: `${avg?.été ?? ''}°C`,
    autumn: `${avg?.automne ?? ''}°C`,
    winter: `${avg?.hiver ?? ''}°C`
  };
};

const mapAmenities = (arr = []) => {
  const mapping = {
    'wifi': 'WiFi gratuit',
    'piscine': 'Piscine',
    'parking': 'Parking',
    'spa': 'Spa',
    'restaurant': 'Restaurant',
    'petit-déjeuner': 'Petit-déjeuner inclus',
    'petit-déjeuner inclus': 'Petit-déjeuner inclus',
    'ac': 'Climatisation',
    'climatisation': 'Climatisation'
  };
  return arr
    .map(a => mapping[a.toLowerCase?.() || a] || null)
    .filter(Boolean);
};

const mapRoomType = (t) => {
  const mapping = {
    'single': 'Simple',
    'double': 'Double',
    'twin': 'Twin',
    'suite': 'Suite',
    'family': 'Familiale',
    'familiale': 'Familiale'
  };
  return mapping[(t || '').toLowerCase()] || 'Double';
};

const mapLanguage = (lang) => {
  const mapping = {
    'kabyle': 'Tamazight',
    'tamazight': 'Tamazight',
    'français': 'Français',
    'french': 'Français',
    'arabe': 'Arabe',
    'arabic': 'Arabe',
    'anglais': 'Anglais',
    'english': 'Anglais'
  };
  return mapping[(lang || '').toLowerCase()] || 'Français';
};

const loadJSON = (file) => JSON.parse(fs.readFileSync(file, 'utf-8'));

// Generate slug from name
const generateSlug = (name) => {
  return name
    .toLowerCase()
    .normalize('NFD') // Decompose accents
    .replace(/[\u0300-\u036f]/g, '') // Remove diacritics
    .replace(/[éèê]/g, 'e')
    .replace(/[àâ]/g, 'a')
    .replace(/[ç]/g, 'c')
    .replace(/[^a-z0-9]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
};

const importData = async () => {
  await connectDB();

  console.log('📦 Chargement des fichiers JSON...');
  const destinationsRaw = loadJSON(dataPath('destinations.json'));
  const hotelsRaw = loadJSON(dataPath('hotels.json'));
  // Optional: activities and transport
  const activitiesRaw = fs.existsSync(dataPath('activities.json')) ? loadJSON(dataPath('activities.json')) : [];
  const transportRaw = fs.existsSync(dataPath('transport.json')) ? loadJSON(dataPath('transport.json')) : [];

  // Clean collections for idempotent seed
  console.log('🧹 Nettoyage des collections (soft reset)...');
  await Promise.all([
    Destination.deleteMany({}),
    Hotel.deleteMany({}),
    Activity.deleteMany({}),
    Transport.deleteMany({})
  ]);

  // Insert Destinations
  console.log(`🗺️  Insertion des destinations (${destinationsRaw.length})...`);
  const destDocs = await Destination.insertMany(
    destinationsRaw.map(d => ({
      name: d.name,
      slug: generateSlug(d.name),
      description: ensureMinLength(d.description || `Découvrez ${d.name}, une destination incontournable en Algérie.`),
      region: mapRegion(d.region),
      wilaya: d.name,
      images: {
        main: `/images/destinations/${d.photo || 'default.jpg'}`,
        gallery: []
      },
      highlights: d.mainAttractions || [],
      climate: undefined,
      bestTimeToVisit: (d.bestSeason || '').split(',').map(s => s.trim()).filter(Boolean),
      averageTemperatures: mapTemps(d.averageTemperatures || {}),
      popularity: Math.floor(Math.random() * 1000),
      averageRating: 0,
      totalReviews: 0,
      isActive: true
    }))
  );

  // Build map from mock id to Mongo _id
  const destIdMap = new Map();
  destinationsRaw.forEach((d, i) => {
    destIdMap.set(d.id, destDocs[i]._id);
  });

  // Insert Hotels
  console.log(`🏨 Insertion des hôtels (${hotelsRaw.length})...`);
  await Hotel.insertMany(
    hotelsRaw.map(h => ({
      name: h.name,
      destination: destIdMap.get(h.destinationId),
      destinationId: h.destinationId,
      category: 'Hôtel',
      stars: h.star || h.stars || 3,
      address: { city: undefined, wilaya: undefined },
      description: ensureMinLength(`${h.name} situé à ${h.location || 'emplacement prisé'} avec services de qualité et accueil chaleureux.`),
      shortDescription: undefined,
      images: {
        main: h.photos?.[0] ? `/images/hotels/${h.photos[0]}` : undefined,
        gallery: h.photos?.slice(1) || []
      },
      pricing: {
        basePrice: h.pricePerNight || 0,
        currency: 'DZD',
        pricePerNight: h.pricePerNight || 0,
        discountPercentage: 0
      },
      amenities: mapAmenities(h.amenities || []),
      roomTypes: (h.roomTypes || []).map(rt => ({ type: mapRoomType(rt), capacity: undefined, price: undefined })),
      availability: { isAvailable: true },
      rating: {
        average: h.guestRating || 0,
        count: h.reviewsCount || 0
      },
      policies: {},
      contact: {}
    }))
  );

  // Insert Activities (optional minimal mapping)
  if (activitiesRaw.length) {
    console.log(`🎯 Insertion des activités (${activitiesRaw.length})...`);
    await Activity.insertMany(
      activitiesRaw.map(a => ({
        name: a.name || 'Activité',
        description: ensureMinLength(a.description || `Activité à ${destDocs[0]?.name || 'DISCOVER'}`, 20),
        destination: destIdMap.get(a.destinationId) || destDocs[0]._id,
        destinationId: a.destinationId,
        category: a.category || 'Culture',
        price: a.price || 0,
        currency: 'DZD',
        duration: a.duration || '2h',
        difficulty: a.difficulty || 'Facile',
        groupSize: { min: 1, max: a.groupSize || 20 },
        languages: (a.languages || ['Français']).map(mapLanguage),
        included: a.included || [],
        notIncluded: a.notIncluded || [],
        providedEquipment: [],
        requiredEquipment: [],
        images: {
          main: a.photo ? `/images/activities/${a.photo}` : undefined,
          gallery: []
        },
        availability: { isAvailable: true }
      }))
    );
  }

  // Insert Transport (optional minimal mapping)
  if (transportRaw.length) {
    console.log(`🚌 Insertion des transports (${transportRaw.length})...`);
    await Transport.insertMany(
      transportRaw.map(t => {
        const [from, to] = (t.route || 'Départ-Arrivée').split('-');
        return {
          type: t.type || 'Bus',
          company: t.company || 'Local',
          route: {
            from: from?.trim() || 'Départ',
            to: to?.trim() || 'Arrivée',
            distance: t.distance || 0,
            duration: t.duration || '3h'
          },
          schedule: {
            departureTime: t.departureTime || '08:00',
            arrivalTime: t.arrivalTime || '11:00',
            frequency: 'Quotidien'
          },
          pricing: {
            basePrice: t.price || 0,
            economy: t.class === 'Economy' ? t.price : undefined,
            business: t.class === 'Business' ? t.price : undefined,
            firstClass: t.class === 'First Class' ? t.price : undefined
          },
          amenities: mapAmenities(t.amenities || []),
          luggage: {},
          policies: {},
          availability: {
            isAvailable: true,
            availableSeats: t.availableSeats || 40
          }
        };
      })
    );
  }

  // Ensure admin user exists
  console.log('👤 Vérification/Création de l’utilisateur admin...');
  const adminEmail = process.env.SEED_ADMIN_EMAIL || 'admin@RahimTravel.local';
  const existingAdmin = await User.findOne({ email: adminEmail });
  if (!existingAdmin) {
    await User.create({
      firstName: 'Admin',
      lastName: 'RahimTravel',
      email: adminEmail,
      password: process.env.SEED_ADMIN_PASSWORD || 'Password123!',
      role: 'admin'
    });
    console.log(`✅ Admin créé: ${adminEmail} / Password123!`);
  } else {
    console.log(`ℹ️  Admin déjà présent: ${adminEmail}`);
  }

  console.log('✅ Import terminé.');
  process.exit(0);
};

const resetDB = async () => {
  await connectDB();
  console.log('🧨 Suppression de toutes les données...');
  await Promise.all([
    Destination.deleteMany({}),
    Hotel.deleteMany({}),
    Activity.deleteMany({}),
    Transport.deleteMany({}),
    User.deleteMany({})
  ]);
  console.log('✅ Réinitialisation terminée.');
  process.exit(0);
};

// Entrypoint
(async () => {
  const arg = process.argv[2];
  if (arg === '--reset') {
    await resetDB();
  } else {
    await importData();
  }
})();
