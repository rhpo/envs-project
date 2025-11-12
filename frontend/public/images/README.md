# Images Directory

Ce dossier contient les images optimisées pour l'application ENVS-RahimTravel.

## Structure

```
images/
├── destinations/    # Images des destinations (20 destinations)
│   ├── alger.jpg
│   ├── oran.jpg
│   ├── constantine.jpg
│   └── ... (20 images au total)
├── hotels/         # Images des hôtels
│   ├── el-aurassi-1.webp
│   └── ...
└── README.md
```

## Format des images

- **Format recommandé**: WebP (meilleure compression)
- **Fallback**: JPEG pour compatibilité
- **Tailles recommandées**:
  - Destinations cards: 800x600px (ratio 4:3)
  - Hôtels cards: 600x400px (ratio 3:2)
  - Détails full: 1200x800px

## Optimisation

Pour optimiser les images avant de les ajouter:

```bash
# Installer cwebp (si pas déjà installé)
# Ubuntu/Debian: sudo apt install webp
# macOS: brew install webp

# Convertir et optimiser une image
cwebp -q 80 input.jpg -o output.webp

# Batch conversion
for f in *.jpg; do cwebp -q 80 "$f" -o "${f%.jpg}.webp"; done
```

## État actuel ✅

Toutes les images de destinations sont présentes (20/20):
- ✅ Images optimisées pour le web
- ✅ Correspondance 1:1 avec destinations.json
- ✅ Chargement lazy avec composant LazyImage

## TODO

- [ ] Ajouter images des hôtels principaux
- [ ] Ajouter plus de destinations (objectif 40+)
- [ ] Optimiser davantage (conversion WebP)
- [ ] Tester le lazy loading sur mobile

## Téléchargement automatique (optionnel)

Vous pouvez récupérer des images libres de droit via l'API Pexels.

1) Renseignez votre clé dans `frontend/.env`:

```
PEXELS_API_KEY=...
```

2) Lancez le script:

```
npm run images:fetch:pexels --prefix frontend
```

Le script lit `mock-data/destinations.json` et enregistre une image par destination dans `public/images/destinations/` avec le nom de fichier attendu par l'application.
