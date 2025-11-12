# 🗄️ Configuration MongoDB Atlas - Minimal (User + Destinations)

> **Note** : Dans le modèle agrégateur, MongoDB stocke uniquement les utilisateurs (auth + favoris) et le contenu éditorial (destinations). Pas de bookings/hôtels/activités.

## 📋 Étapes de Configuration (5 minutes)

### 1. Créer un Compte MongoDB Atlas

1. Allez sur https://www.mongodb.com/cloud/atlas/register
2. Inscrivez-vous avec Google ou email
3. Sélectionnez **M0 FREE** (512MB gratuit - largement suffisant)

### 2. Créer un Cluster

1. Cliquez sur **"Build a Database"** ou **"Create"**
2. Choisissez **M0** (Free Tier)
3. Sélectionnez **AWS** ou **Google Cloud**
4. Région : **Frankfurt** (le plus proche de l'Algérie)
5. Nommez le cluster : `RahimTravel-cluster`
6. Cliquez sur **"Create Cluster"**

### 3. Créer un Utilisateur de Base de Données

1. Sécurité → Database Access → Add New Database User
2. Authentication Method : **Password**
3. Username : `RahimTravel_user`
4. Password : Générez un mot de passe fort (notez-le !)
5. Database User Privileges : **Read and write to any database**
6. Cliquez sur **"Add User"**

### 4. Whitelist IP (Autoriser les Connexions)

1. Sécurité → Network Access → Add IP Address
2. Sélectionnez **"Allow Access from Anywhere"**
   - IP Address: `0.0.0.0/0`
   - Ou ajoutez votre IP publique uniquement
3. Cliquez sur **"Confirm"**

### 5. Obtenir le Connection String

1. Databases → Connect → **Connect your application**
2. Driver : **Node.js**
3. Version : **5.5 or later**
4. Copiez le connection string :
   ```
   mongodb+srv://RahimTravel_user:<password>@RahimTravel-cluster.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```
5. Remplacez `<password>` par votre mot de passe

### 6. Configurer dans .env

Modifiez le fichier `backend/.env` :

```env
MONGODB_URI=mongodb+srv://RahimTravel_user:VOTRE_MOT_DE_PASSE@RahimTravel-cluster.xxxxx.mongodb.net/RahimTravel?retryWrites=true&w=majority
JWT_SECRET=votre_secret_jwt_random_string_123
PORT=4000
```

⚠️ **Important** : Remplacez `VOTRE_MOT_DE_PASSE` et `xxxxx` par vos valeurs !

## 🧪 Tester la Connexion

```bash
cd /home/samy/Bureau/ENVS/ENVS-RahimTravel/backend
npm run dev
```

Vous devriez voir :
```
✅ MongoDB connecté: RahimTravel-cluster-shard-00-00.xxxxx.mongodb.net
📊 Base de données: RahimTravel
🚀 Serveur démarré sur le port 4000
```

## 📦 Collections MongoDB (Minimal)

Dans le modèle agrégateur, vous n'aurez que **2 collections** :

1. **users** : Authentification + favoris
   ```json
   {
     "_id": "ObjectId",
     "name": "Samy",
     "email": "samy@example.com",
     "password": "hashed_password",
     "favorites": [
       { "type": "hotel", "externalId": "12345", "name": "Hôtel XYZ", "url": "..." }
     ],
     "createdAt": "2025-10-25"
   }
   ```

2. **destinations** : Contenu éditorial sur l'Algérie
   ```json
   {
     "_id": "ObjectId",
     "name": "Tamanrasset",
     "description": "Capitale du Hoggar...",
     "region": "Sud",
     "image": "/assets/destinations/tamanrasset.jpg",
     "highlights": ["Assekrem", "Art rupestre", "Caravanes"],
     "bestTime": "Octobre à Mars"
   }
   ```

**Pas de collections** : bookings, hotels, activities, transport (obsolètes)

## 🔧 MongoDB Compass (Optionnel)

Pour visualiser vos données graphiquement :

1. Téléchargez : https://www.mongodb.com/products/compass
2. Installez MongoDB Compass
3. Connectez avec le même connection string
4. Explorez votre base de données `RahimTravel` → collections `users` et `destinations`

## 🆘 Problèmes Courants

### Erreur : "Authentication failed"
- Vérifiez username/password dans le connection string
- Assurez-vous que l'utilisateur existe dans Database Access

### Erreur : "Connection timeout"
- Vérifiez que 0.0.0.0/0 est dans Network Access
- Vérifiez votre connexion Internet

### Erreur : "MONGODB_URI is not defined"
- Vérifiez que le fichier .env existe dans `backend/`
- Vérifiez qu'il n'y a pas d'espaces avant/après `=`

## 📚 Ressources

- Documentation : https://docs.atlas.mongodb.com/
- Tutoriel connexion : https://www.mongodb.com/docs/atlas/driver-connection/

---

**Note** : MongoDB Atlas est gratuit pour toujours (M0 tier) et largement suffisant pour un agrégateur qui stocke uniquement users + destinations.
