# Mock Data - RahimTravel

# Mock Data for ENVS-RahimTravel

**Status:** ✅ **ACTIVELY USED** - These files are the current data source for the MVP

## Overview

This directory contains mock JSON data used throughout the application. While the backend provides some API endpoints (bookings, reviews, user management), the frontend currently relies on these static files for:

- **Destinations** - Algerian tourist destinations
- **Hotels** - Accommodation options
- **Transport** - Flight and travel options
- **Activities** - Tourist activities and excursions
- **Reviews** - (Legacy) - Now replaced by backend API

## File Status

| File | Status | Used By | Backend Ready? |
|------|--------|---------|----------------|
| `destinations.json` | ✅ Active | dataService.js, Destinations page, Booking flow | ❌ No API yet |
| `hotels.json` | ✅ Active | dataService.js, Hotel booking component | ❌ No API yet |
| `transport.json` | ✅ Active | dataService.js, Transport booking | ❌ No API yet |
| `activities.json` | ✅ Active | dataService.js, Activities planning | ❌ No API yet |
| `reviews.json` | ⚠️ Legacy | dataService.js (not used) | ✅ Backend API available |
| `users.json` | ⚠️ Legacy | Not imported anywhere | ✅ Backend handles auth |

## Usage

All data is imported and served through `frontend/src/services/dataService.js`:

```javascript
import destinationsData from '../../../mock-data/destinations.json';
import hotelsData from '../../../mock-data/hotels.json';
import transportData from '../../../mock-data/transport.json';
import activitiesData from '../../../mock-data/activities.json';
```

## Migration Path

To migrate from mock data to backend APIs:

1. **Phase 1** (Current): Frontend uses mock JSON files
2. **Phase 2** (Future): Backend implements destination/hotel/transport APIs
3. **Phase 3** (Migration): Update `dataService.js` to fetch from backend
4. **Phase 4** (Cleanup): Remove unused JSON files

## ⚠️ Do Not Delete

**DO NOT DELETE** `destinations.json`, `hotels.json`, `transport.json`, or `activities.json` until:
- Backend APIs are implemented for these resources
- Frontend is updated to use the new APIs
- Testing confirms all features work with backend data

## Candidates for Removal

- ❌ `reviews.json` - Backend API exists (`/api/reviews`), but kept for reference
- ❌ `users.json` - Never imported, backend handles authentication

- **destinations.json** - 20 destinations algériennes avec images
- **hotels.json** - Hôtels par destination
- **transport.json** - Options de transport (vols, trains, bus)
- **activities.json** - Activités touristiques
- **users.json** - Utilisateurs de test
- **reviews.json** - Avis utilisateurs

Utilisez ces fichiers pour le développement et les tests.

## Destinations (20)

Toutes les destinations ont une image correspondante dans `frontend/public/images/destinations/`:

**North Coast (6):** Alger, Oran, Annaba, Tipaza, Jijel, Skikda
**Sahara & South (7):** Tamanrasset, Djanet, Ghardaïa, Timimoun, Béchar, El Oued, Biskra
**Interior & Mountains (7):** Constantine, Tlemcen, Batna, Sétif, Tizi Ouzou, Béjaïa Montagnes, Chréa

## Utilisation

```javascript
import destinationsData from '../../../mock-data/destinations.json';
```
