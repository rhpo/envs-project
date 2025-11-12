# 🚀 RahimTravel Backend API

Backend API pour l'application RahimTravel - Réservation de voyages en Algérie

## 📋 Prérequis

- Node.js 18+
- npm ou yarn
- MongoDB (local ou Atlas)

## 🔧 Installation

```bash
# Installer les dépendances
npm install

# Créer le fichier .env
cp .env.example .env

# Modifier .env avec vos valeurs
```

## ⚙️ Configuration

Créez un fichier `.env` à la racine du dossier backend :

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/RahimTravel
JWT_SECRET=votre_secret_jwt_super_complexe_ici
JWT_EXPIRE=7d
FRONTEND_URL=http://localhost:5173
```

### MongoDB Atlas (Recommandé)

1. Créez un compte sur https://www.mongodb.com/cloud/atlas
2. Créez un cluster gratuit (M0)
3. Créez un utilisateur de base de données
4. Whitelist IP : `0.0.0.0/0`
5. Obtenez votre connection string
6. Remplacez dans `.env` :
   ```
   MONGODB_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/RahimTravel
   ```

## 🚀 Démarrage

```bash
# Mode développement (avec nodemon)
npm run dev

# Mode production
npm start
```

Le serveur démarre sur `http://localhost:5000`

## 📡 Routes API

### Santé
- `GET /api/health` - Vérifier l'état de l'API

### Authentification
- `POST /api/auth/signup` - Inscription
- `POST /api/auth/login` - Connexion
- `GET /api/auth/me` - Profil utilisateur

### Destinations
- `GET /api/destinations` - Liste des destinations
- `GET /api/destinations/slug/:slug` - Détail par slug
- `GET /api/destinations/:id` - Détail d'une destination
- `GET /api/destinations/featured/popular` - Destinations populaires
- `POST /api/destinations` - Créer (admin)
- `PUT /api/destinations/:id` - Mettre à jour (admin)
- `DELETE /api/destinations/:id` - Désactiver (admin)

### Réservations
- `POST /api/bookings` - Créer une réservation
- `GET /api/bookings/my-bookings` - Mes réservations
- `GET /api/bookings/:id` - Détail de réservation
- `GET /api/bookings/number/:bookingNumber` - Par numéro
- `PUT /api/bookings/:id` - Modifier
- `PUT /api/bookings/:id/cancel` - Annuler
- `PUT /api/bookings/:id/confirm-payment` - Confirmer paiement
- `GET /api/bookings/admin/all` - Toutes (admin)

## 🛠️ Technologies

- **Express.js** - Framework web
- **Mongoose** - ODM MongoDB
- **JWT** - Authentification
- **Helmet** - Sécurité HTTP
- **CORS** - Cross-Origin Resource Sharing
- **Morgan** - Logging
- **express-validator** - Validation

## 📁 Structure

```
backend/
├── src/
│   ├── config/         # Configuration (DB, JWT)
│   ├── models/         # Modèles Mongoose
│   ├── routes/         # Routes Express
│   ├── controllers/    # Logique métier
│   ├── middleware/     # Middleware (auth, validation)
│   ├── utils/          # Utilitaires
│   ├── app.js          # Configuration Express
│   └── server.js       # Point d'entrée
├── .env                # Variables d'environnement
├── .env.example        # Template .env
└── package.json
```

## 🧪 Tests

```bash
# Tester l'API
curl http://localhost:5000/api/health
```

Ou utilisez Postman/Thunder Client pour tester toutes les routes.

## 📚 Documentation

Voir `BACKEND-GUIDE.md` pour le guide complet de développement.

## 🔐 Sécurité

- ✅ Helmet pour headers HTTP sécurisés
- ✅ Rate limiting (100 requêtes/15min)
- ✅ CORS configuré
- ✅ Variables d'environnement (.env)
- ✅ JWT pour authentification

## 🤝 Contribution

1. Créer une branche (`git checkout -b feature/ma-fonctionnalite`)
2. Commit (`git commit -m 'Ajout fonctionnalité'`)
3. Push (`git push origin feature/ma-fonctionnalite`)
4. Créer une Pull Request

## 📄 Licence

MIT
- models/
- middleware/
- utils/

Voir le dossier racine pour la documentation complète.
