#!/usr/bin/env node

/* eslint-disable no-console */
/* eslint-env node */

/**
 * PWA Icons Generator
 * Generates all required icon sizes for Progressive Web App
 * 
 * Usage: node scripts/generate-pwa-icons.mjs
 */

import sharp from 'sharp';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Configuration
const SOURCE_ICON = path.join(__dirname, '../public/icons/icon-512x512.png');
const OUTPUT_DIR = path.join(__dirname, '../public/icons');

// Required PWA icon sizes
const ICON_SIZES = [
  { size: 72, name: 'icon-72x72.png' },
  { size: 96, name: 'icon-96x96.png' },
  { size: 128, name: 'icon-128x128.png' },
  { size: 144, name: 'icon-144x144.png' },
  { size: 152, name: 'icon-152x152.png' },
  { size: 192, name: 'icon-192x192.png' },
  { size: 384, name: 'icon-384x384.png' },
  { size: 512, name: 'icon-512x512.png' }
];

// Apple Touch Icons
const APPLE_ICONS = [
  { size: 120, name: 'apple-touch-icon-120x120.png' },
  { size: 152, name: 'apple-touch-icon-152x152.png' },
  { size: 180, name: 'apple-touch-icon-180x180.png' }
];

// Favicon sizes
const FAVICON_SIZES = [
  { size: 16, name: 'favicon-16x16.png' },
  { size: 32, name: 'favicon-32x32.png' },
  { size: 48, name: 'favicon-48x48.png' }
];

/**
 * Check if source icon exists
 */
async function checkSourceIcon() {
  try {
    await fs.access(SOURCE_ICON);
    console.log('✅ Source icon found:', SOURCE_ICON);
    return true;
  } catch {
    console.error('❌ Source icon not found:', SOURCE_ICON);
    console.log('\n📝 Please create a 512x512 PNG icon at:');
    console.log('   frontend/public/icons/icon-512x512.png');
    console.log('\n💡 Tip: Use a high-quality square logo for best results');
    return false;
  }
}

/**
 * Ensure output directory exists
 */
async function ensureOutputDir() {
  try {
    await fs.mkdir(OUTPUT_DIR, { recursive: true });
    console.log('✅ Output directory ready:', OUTPUT_DIR);
  } catch (error) {
    console.error('❌ Failed to create output directory:', error.message);
    throw error;
  }
}

/**
 * Generate a single icon
 */
async function generateIcon(size, name, outputPath) {
  try {
    await sharp(SOURCE_ICON)
      .resize(size, size, {
        fit: 'contain',
        background: { r: 255, g: 255, b: 255, alpha: 0 }
      })
      .png({ quality: 100, compressionLevel: 9 })
      .toFile(outputPath);
    
    console.log(`  ✅ ${name} (${size}x${size})`);
    return true;
  } catch (error) {
    console.error(`  ❌ Failed to generate ${name}:`, error.message);
    return false;
  }
}

/**
 * Generate favicon.ico (multi-resolution)
 */
async function generateFavicon() {
  try {
    const faviconPath = path.join(__dirname, '../public/favicon.ico');
    
    // Generate 32x32 as favicon (most common size)
    await sharp(SOURCE_ICON)
      .resize(32, 32, {
        fit: 'contain',
        background: { r: 255, g: 255, b: 255, alpha: 0 }
      })
      .png()
      .toFile(faviconPath.replace('.ico', '-temp.png'));
    
    // Note: Sharp doesn't support .ico format, so we'll generate PNG
    // User can convert to .ico later if needed
    await fs.rename(
      faviconPath.replace('.ico', '-temp.png'),
      faviconPath.replace('.ico', '.png')
    );
    
    console.log('  ✅ favicon.png (32x32)');
    console.log('  ℹ️  Rename to favicon.ico if needed');
  } catch (error) {
    console.error('  ❌ Failed to generate favicon:', error.message);
  }
}

/**
 * Generate maskable icon (for Android adaptive icons)
 */
async function generateMaskableIcon() {
  try {
    const maskablePath = path.join(OUTPUT_DIR, 'icon-512x512-maskable.png');
    
    // Add padding for maskable icon (safe zone)
    await sharp(SOURCE_ICON)
      .resize(410, 410) // 80% of 512 for safe zone
      .extend({
        top: 51,
        bottom: 51,
        left: 51,
        right: 51,
        background: { r: 255, g: 255, b: 255, alpha: 1 } // White background
      })
      .png({ quality: 100 })
      .toFile(maskablePath);
    
    console.log('  ✅ icon-512x512-maskable.png (with safe zone)');
  } catch (error) {
    console.error('  ❌ Failed to generate maskable icon:', error.message);
  }
}

/**
 * Update manifest.json with generated icons
 */
async function updateManifest() {
  try {
    const manifestPath = path.join(__dirname, '../public/manifest.json');
    const manifestContent = await fs.readFile(manifestPath, 'utf-8');
    const manifest = JSON.parse(manifestContent);
    
    // Update icons array
    manifest.icons = [
      ...ICON_SIZES.map(({ size, name }) => ({
        src: `/icons/${name}`,
        sizes: `${size}x${size}`,
        type: 'image/png',
        purpose: 'any'
      })),
      {
        src: '/icons/icon-512x512-maskable.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable'
      }
    ];
    
    await fs.writeFile(manifestPath, JSON.stringify(manifest, null, 2));
    console.log('  ✅ manifest.json updated with icon paths');
  } catch (error) {
    console.error('  ❌ Failed to update manifest.json:', error.message);
  }
}

/**
 * Generate README for icons directory
 */
async function generateReadme() {
  const readmeContent = `# PWA Icons

This directory contains all Progressive Web App icons generated automatically.

## 📱 Generated Icons

### Standard PWA Icons
- \`icon-72x72.png\` - Android Chrome
- \`icon-96x96.png\` - Android Chrome
- \`icon-128x128.png\` - Android Chrome
- \`icon-144x144.png\` - Android Chrome, Windows 8
- \`icon-152x152.png\` - iPad
- \`icon-192x192.png\` - Android Chrome (recommended)
- \`icon-384x384.png\` - Android Chrome
- \`icon-512x512.png\` - Android Chrome (recommended), splash screens

### Maskable Icon
- \`icon-512x512-maskable.png\` - Android adaptive icon with safe zone

### Apple Touch Icons
- \`apple-touch-icon-120x120.png\` - iPhone
- \`apple-touch-icon-152x152.png\` - iPad
- \`apple-touch-icon-180x180.png\` - iPhone Plus

### Favicons
- \`favicon-16x16.png\` - Browser tab
- \`favicon-32x32.png\` - Browser tab
- \`favicon-48x48.png\` - Windows

## 🔄 Regenerate Icons

To regenerate all icons from the source:

\`\`\`bash
npm run generate-icons
\`\`\`

## 📝 Requirements

- Source icon: \`icon-512x512.png\` (512x512 PNG)
- Should be a square logo with transparent or white background
- High quality for best results

## ✨ Auto-generated

Generated on: ${new Date().toLocaleDateString('fr-FR', { 
  year: 'numeric', 
  month: 'long', 
  day: 'numeric' 
})}

**Do not edit these files manually** - they will be overwritten when regenerated.
`;

  try {
    const readmePath = path.join(OUTPUT_DIR, 'README.md');
    await fs.writeFile(readmePath, readmeContent);
    console.log('  ✅ README.md created');
  } catch (error) {
    console.error('  ❌ Failed to create README:', error.message);
  }
}

/**
 * Main execution
 */
async function main() {
  console.log('🎨 PWA Icons Generator\n');
  console.log('=' .repeat(50));
  
  // Check if source icon exists
  const sourceExists = await checkSourceIcon();
  if (!sourceExists) {
    process.exit(1);
  }
  
  // Ensure output directory
  await ensureOutputDir();
  
  console.log('\n📦 Generating PWA icons...\n');
  
  let successCount = 0;
  let totalCount = 0;
  
  // Generate standard PWA icons
  console.log('Standard PWA Icons:');
  for (const { size, name } of ICON_SIZES) {
    const outputPath = path.join(OUTPUT_DIR, name);
    totalCount++;
    if (await generateIcon(size, name, outputPath)) {
      successCount++;
    }
  }
  
  // Generate Apple Touch Icons
  console.log('\nApple Touch Icons:');
  for (const { size, name } of APPLE_ICONS) {
    const outputPath = path.join(OUTPUT_DIR, name);
    totalCount++;
    if (await generateIcon(size, name, outputPath)) {
      successCount++;
    }
  }
  
  // Generate Favicons
  console.log('\nFavicons:');
  for (const { size, name } of FAVICON_SIZES) {
    const outputPath = path.join(OUTPUT_DIR, name);
    totalCount++;
    if (await generateIcon(size, name, outputPath)) {
      successCount++;
    }
  }
  
  // Generate special icons
  console.log('\nSpecial Icons:');
  await generateMaskableIcon();
  await generateFavicon();
  
  // Update manifest.json
  console.log('\n📝 Updating configuration...\n');
  await updateManifest();
  await generateReadme();
  
  // Summary
  console.log('\n' + '='.repeat(50));
  console.log(`\n✨ Done! Generated ${successCount}/${totalCount} icons successfully`);
  console.log('\n📱 Your PWA is now ready with all required icons!');
  console.log('\n💡 Next steps:');
  console.log('   1. Check frontend/public/icons/ directory');
  console.log('   2. Verify manifest.json has been updated');
  console.log('   3. Test PWA installation on mobile device');
  console.log('   4. Run: npm run build && npm run preview\n');
}

// Run the script
main().catch(error => {
  console.error('\n❌ Fatal error:', error);
  process.exit(1);
});
