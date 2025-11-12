#!/usr/bin/env node
/* eslint-env node */
/* eslint-disable no-console */
/**
 * Fetch destination images from Pexels (royalty-free) using the API.
 *
 * - Reads destinations from ../../mock-data/destinations.json
 * - Uses each item's `name` to search ("<name> Algeria")
 * - Saves image to frontend/public/images/destinations/<photo>
 * - Skips files that already exist
 *
 * Usage:
 *   PEXELS_API_KEY=your_key node scripts/fetch-destination-images.mjs
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const rootDir = path.resolve(__dirname, '..');
const repoRoot = path.resolve(rootDir, '..');
const destinationsJsonPath = path.resolve(repoRoot, 'mock-data', 'destinations.json');
const outDir = path.resolve(rootDir, 'public', 'images', 'destinations');

async function ensureOutDir() {
  await fs.promises.mkdir(outDir, { recursive: true });
}

function sleep(ms) { return new Promise(res => setTimeout(res, ms)); }

async function readDestinations() {
  const buf = await fs.promises.readFile(destinationsJsonPath, 'utf8');
  return JSON.parse(buf);
}

function buildQuery(name) {
  // Improve some ambiguous queries
  const extras = 'Algeria';
  return `${name} ${extras}`;
}

async function fetchJson(url, headers = {}) {
  const res = await fetch(url, { headers });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return res.json();
}

async function fetchBinary(url, headers = {}) {
  const res = await fetch(url, { headers });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  const arrayBuffer = await res.arrayBuffer();
  return Buffer.from(arrayBuffer);
}

async function run() {
  const API_KEY = process.env.PEXELS_API_KEY;
  if (!API_KEY) {
    console.error('Missing PEXELS_API_KEY env var. Get one at https://www.pexels.com/api/');
    process.exit(1);
  }

  await ensureOutDir();

  const destinations = await readDestinations();
  console.log(`Found ${destinations.length} destinations.`);

  let success = 0, skipped = 0, failed = 0;
  for (const d of destinations) {
    const filename = d.photo; // use photo field from JSON so UI finds it
    const destPath = path.resolve(outDir, filename);

    if (fs.existsSync(destPath)) {
      console.log(`[skip] ${filename} already exists`);
      skipped++;
      continue;
    }

    const query = buildQuery(d.name);
    const url = `https://api.pexels.com/v1/search?query=${encodeURIComponent(query)}&per_page=1&orientation=landscape`;

    try {
      const json = await fetchJson(url, { Authorization: API_KEY });
      const photo = json?.photos?.[0];
      if (!photo) throw new Error('No photo found');
      const imgUrl = photo.src?.landscape || photo.src?.large || photo.src?.original;
      if (!imgUrl) throw new Error('No image URL in photo');

      const bin = await fetchBinary(imgUrl);
      await fs.promises.writeFile(destPath, bin);
      console.log(`[ok] Saved ${filename}`);
      success++;

      // be nice to the API
      await sleep(500);
    } catch (err) {
      console.error(`[fail] ${d.name} -> ${filename}: ${err.message}`);
      failed++;
    }
  }

  console.log(`\nDone. success=${success} skipped=${skipped} failed=${failed}`);
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
