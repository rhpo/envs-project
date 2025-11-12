// Simple mapping for common Algerian cities to IATA airport codes
// Extend as needed. If a city isn't found, try to use the closest major airport.

export const CITY_TO_IATA = {
  'Alger': 'ALG', // Houari Boumediene
  'Algiers': 'ALG',
  'Oran': 'ORN', // Ahmed Ben Bella
  'Béjaïa': 'BJA',
  'Bejaia': 'BJA',
  'Constantine': 'CZL',
  'Annaba': 'AAE',
  'Tlemcen': 'TLM',
  'Ghardaïa': 'GHA',
  'Ghardaia': 'GHA',
  'Tamanrasset': 'TMR',
  'Djanet': 'DJG',
  'Adrar': 'AZR',
  'Timimoun': 'TMX',
  'Tindouf': 'TIN',
  'Ouargla': 'OGX',
  'Batna': 'BLJ',
  'Biskra': 'BSK',
  'Sétif': 'QSF',
  'Setif': 'QSF',
};

export function cityToIata(name) {
  if (!name) return null;
  const key = String(name).trim();
  // Try exact
  if (CITY_TO_IATA[key]) return CITY_TO_IATA[key];
  // Try case-insensitive
  const found = Object.entries(CITY_TO_IATA).find(([k]) => k.toLowerCase() === key.toLowerCase());
  if (found) return found[1];
  // Try removing accents basic fallback
  const normalize = (s) => s.normalize?.('NFD').replace(/[\u0300-\u036f]/g, '') || s;
  const nk = normalize(key).toLowerCase();
  const found2 = Object.entries(CITY_TO_IATA).find(([k]) => normalize(k).toLowerCase() === nk);
  return found2 ? found2[1] : null;
}
