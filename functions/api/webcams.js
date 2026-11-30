import { CACHE_SECONDS, apiError, cacheMatch, cachePut, fetchUpstream, json } from './_lib.js';
import { findStation } from '../../src/stations.js';

// Dernières images publiées par skiinfo.fr pour les stations sans lecteur intégrable.
// shortcut: lit le HTML de skiinfo, à revoir si leur balisage change (la réponse sera alors une liste vide).
const IMAGE = /<img src="(https:\/\/ots-webcams\.s3\.amazonaws\.com\/[\w/-]+?\/(\d{4}-\d{2}-\d{2})_(\d{2})(\d{2}))\/la\.jpg" alt="([^"<>]*)"/g;

const ENTITIES = { '&amp;': '&', '&quot;': '"', '&#x27;': "'", '&#39;': "'" };
const decodeEntities = (text) => text.replace(/&(amp|quot|#x27|#39);/g, (entity) => ENTITIES[entity]);

export function parseWebcams(html) {
  const seen = new Set();
  const cams = [];
  for (const [, base, day, hh, mm, title] of html.matchAll(IMAGE)) {
    if (seen.has(base)) continue;
    seen.add(base);
    cams.push({ title: decodeEntities(title), image: `${base}/xl.jpg`, thumb: `${base}/la.jpg`, date: `${day}T${hh}:${mm}:00Z` });
  }
  return cams;
}

export async function onRequestGet(context) {
  const station = findStation(new URL(context.request.url).searchParams.get('station') ?? '');
  if (!station) return apiError(404, 'Station inconnue.');
  if (!station.webcams.startsWith('https://www.skiinfo.fr/')) return json([]);

  const cacheKey = `https://webcams.internal/${station.id}`;
  const cached = await cacheMatch(context, cacheKey);
  if (cached) return cached;

  let html;
  try {
    const upstream = await fetchUpstream(station.webcams);
    if (!upstream.ok) throw new Error(String(upstream.status));
    html = await upstream.text();
  } catch {
    return apiError(502, 'Les webcams sont momentanément indisponibles.');
  }

  const response = json(parseWebcams(html), {
    headers: { 'cache-control': `public, max-age=${CACHE_SECONDS}` },
  });
  cachePut(context, cacheKey, response);
  return response;
}
