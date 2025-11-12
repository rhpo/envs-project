require('dotenv').config();
const app = require('./app');
const connectDB = require('./config/db');

// Variables d'environnement
const PORT = process.env.PORT || 5000;
const NODE_ENV = process.env.NODE_ENV || 'development';

/**
 * Valider les variables d'environnement requises
 */
const validateEnvVariables = () => {
  const required = {
    MONGODB_URI: process.env.MONGODB_URI,
    JWT_SECRET: process.env.JWT_SECRET
  };

  const missing = [];
  const warnings = [];

  // Vérifier les variables critiques
  Object.entries(required).forEach(([key, value]) => {
    if (!value) {
      missing.push(key);
    }
  });

  // Avertissements pour variables recommandées
  if (!process.env.PORT) {
    warnings.push('PORT (using default: 5000)');
  }

  if (!process.env.NODE_ENV) {
    warnings.push('NODE_ENV (using default: development)');
  }

  // Afficher les résultats
  if (missing.length > 0) {
    console.error('\n❌ Variables d\'environnement manquantes:');
    missing.forEach(key => console.error(`   - ${key}`));
    console.error('\n💡 Créez un fichier .env à la racine du projet backend avec:');
    console.error('   MONGODB_URI=mongodb://localhost:27017/envs-RahimTravel');
    console.error('   JWT_SECRET=your_secret_key_here');
    console.error('   PORT=5000\n');
    throw new Error(`Variables d'environnement manquantes: ${missing.join(', ')}`);
  }

  if (warnings.length > 0 && NODE_ENV === 'development') {
    console.warn('\n⚠️  Variables d\'environnement recommandées manquantes:');
    warnings.forEach(msg => console.warn(`   - ${msg}`));
    console.warn('');
  }

  console.log('✅ Variables d\'environnement validées\n');
};

// Fonction de démarrage du serveur
const startServer = async () => {
  try {
    // Valider les variables d'environnement
    validateEnvVariables();

    // Connexion à MongoDB
    await connectDB();

    // Démarrage du serveur Express
    app.listen(PORT, () => {
      console.log(`\n🚀 Serveur démarré en mode ${NODE_ENV}`);
      console.log(`📡 Port: ${PORT}`);
      console.log(`🌐 URL: http://localhost:${PORT}`);
      console.log(`✅ Health check: http://localhost:${PORT}/api/health\n`);
    });

  } catch (error) {
    console.error('❌ Erreur au démarrage du serveur:', error.message);
    process.exit(1);
  }
};

// Gestion des erreurs non capturées
process.on('unhandledRejection', (err) => {
  console.error('❌ Erreur non gérée (Unhandled Rejection):', err.message);
  console.error(err);
  // Fermer le serveur proprement
  process.exit(1);
});

process.on('uncaughtException', (err) => {
  console.error('❌ Exception non capturée (Uncaught Exception):', err.message);
  console.error(err);
  process.exit(1);
});

// Démarrage
startServer();
