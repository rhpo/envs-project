# PWA Icons

This directory should contain the PWA icons for the ENVS-RahimTravel application.

## Required Icons

Generate the following icons from your logo:

- icon-72x72.png
- icon-96x96.png
- icon-128x128.png
- icon-144x144.png
- icon-152x152.png
- icon-192x192.png
- icon-384x384.png
- icon-512x512.png

## Quick Generation

You can use online tools to generate all required sizes:

1. **RealFaviconGenerator** (https://realfavicongenerator.net/)
   - Upload your logo
   - Generate all PWA icons automatically

2. **PWA Asset Generator** (https://github.com/elegantapp/pwa-asset-generator)
   ```bash
   npx pwa-asset-generator logo.svg ./public/icons
   ```

3. **Favicon.io** (https://favicon.io/)
   - Simple online generator
   - Supports various formats

## Temporary Solution

For development, you can use placeholder icons or copy the same image at different sizes.

Example using ImageMagick:
```bash
convert logo.png -resize 72x72 icon-72x72.png
convert logo.png -resize 96x96 icon-96x96.png
convert logo.png -resize 128x128 icon-128x128.png
convert logo.png -resize 144x144 icon-144x144.png
convert logo.png -resize 152x152 icon-152x152.png
convert logo.png -resize 192x192 icon-192x192.png
convert logo.png -resize 384x384 icon-384x384.png
convert logo.png -resize 512x512 icon-512x512.png
```

## Guidelines

- Use PNG format
- Ensure icons are square
- Use transparent background or brand color background
- Icons should be recognizable at small sizes
- Follow Material Design icon guidelines for Android
- Follow iOS icon guidelines for Apple devices
