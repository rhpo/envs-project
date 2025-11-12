const mongoose = require('mongoose');
let MongoMemoryServer; // chargé à la demande

/**
 * Sanitize a URI for logging by obscuring sensitive information.
 *
 * The function checks if the provided URI is valid. If valid, it creates a new URL object and obscures the username and password if they exist.
 * If the URI is invalid or empty, it returns the original URI or an empty string.
 *
 * @param uri - The URI to be sanitized.
 * @returns The sanitized URI as a string, or an empty string if the input is falsy.
 */
const sanitizeUriForLog = (uri) => {
  if (!uri) return '';
  try {
    const u = new URL(uri);
    if (u.username || u.password) {
      u.username = u.username ? '***' : '';
      u.password = u.password ? '***' : '';
    }
    return u.toString();
  } catch {
    return uri;
  }
};

const connectDB = async () => {
  try {
    let uri;

    if (process.env.MONGODB_USE_MEMORY === 'true') {
      // Démarrer une base Mongo en mémoire (développement)
      try {
        ({ MongoMemoryServer } = require('mongodb-memory-server'));
      } catch (e) {
        console.error('⚠️ mongodb-memory-server non installé. Exécutez: npm i -D mongodb-memory-server');
        throw e;
      }
      const mem = await MongoMemoryServer.create({ instance: { dbName: 'RahimTravel' } });
      uri = mem.getUri();
      console.log('🧠 MongoDB en mémoire démarré');
    } else {
      // Prefer cloud URI, fallback to local if missing
      uri = process.env.MONGODB_URI || process.env.MONGODB_URI_LOCAL || 'mongodb://localhost:27017/RahimTravel';
    }

    console.log(`🗄️  Tentative de connexion MongoDB via: ${sanitizeUriForLog(uri)}`);

    const conn = await mongoose.connect(uri);

    console.log(`✅ MongoDB connecté: ${conn.connection.host}`);
    // Log database name
    console.log(`📊 Base de données: ${conn.connection.name}`);

  } catch (error) {
    console.error(`❌ Erreur de connexion MongoDB: ${error.message}`);
    console.error('💡 Astuces:');
    console.error('- Vérifiez vos identifiants MongoDB Atlas ou utilisez MONGODB_URI_LOCAL');
    console.error('- Pour du local: mongodb://localhost:27017/RahimTravel (Docker ou service local)');
    process.exit(1);
  }
};

// Gestion des événements de connexion
mongoose.connection.on('connected', () => {
  console.log('Mongoose connecté à MongoDB');
});

mongoose.connection.on('error', (err) => {
  console.error(`Mongoose erreur de connexion: ${err}`);
});

mongoose.connection.on('disconnected', () => {
  console.log('Mongoose déconnecté');
});

// Fermeture propre de la connexion
process.on('SIGINT', async () => {
  await mongoose.connection.close();
  console.log('Connexion MongoDB fermée suite à l\'arrêt de l\'application');
  process.exit(0);
});

module.exports = connectDB;
