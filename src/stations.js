// Stations des Pyrénées françaises (liste skiinfo.fr + groupe N'PY).
// shortcut: coordonnées et altitudes approximatives (front de neige / sommet du domaine), à affiner station par station.
// Puigmal (fermée) et le Pic du Midi (pas un domaine skiable) sont volontairement absents.
const NPY = (path) => `https://www.n-py.com/fr/${path}/webcams`;
const SKIINFO = (slug) => `https://www.skiinfo.fr/pyrenees/${slug}/webcams`;

export const STATIONS = [
  // id, nom, massif, lat, lon, alt. basse, alt. haute, page webcams, N'PY
  ['cauterets', 'Cauterets', 'Hautes-Pyrénées', 42.868, -0.12, 1730, 2415, NPY('cauterets'), true],
  ['gourette', 'Gourette', 'Pyrénées-Atlantiques', 42.958, -0.333, 1400, 2400, NPY('gourette'), true],
  ['grand-tourmalet', 'Grand Tourmalet', 'Hautes-Pyrénées', 42.909, 0.179, 1400, 2500, NPY('grand-tourmalet'), true],
  ['pierre-saint-martin', 'La Pierre Saint-Martin', 'Pyrénées-Atlantiques', 42.98, -0.75, 1500, 2150, NPY('pierre-saint-martin'), true],
  ['luz-ardiden', 'Luz Ardiden', 'Hautes-Pyrénées', 42.874, -0.07, 1680, 2500, NPY('luz-ardiden'), true],
  ['peyragudes', 'Peyragudes', 'Hautes-Pyrénées', 42.792, 0.452, 1600, 2400, NPY('peyragudes'), true],
  ['piau-engaly', 'Piau-Engaly', 'Hautes-Pyrénées', 42.786, 0.158, 1420, 2600, NPY('piau-engaly'), true],
  ['saint-lary', 'Saint-Lary', 'Hautes-Pyrénées', 42.81, 0.31, 1700, 2500, SKIINFO('saint-lary-soulan'), false],
  ['val-louron', 'Val Louron', 'Hautes-Pyrénées', 42.8, 0.4, 1450, 2150, SKIINFO('val-louron'), false],
  ['gavarnie', 'Gavarnie-Gèdre', 'Hautes-Pyrénées', 42.74, 0.03, 1850, 2400, SKIINFO('gavarnie-gedre'), false],
  ['hautacam', 'Hautacam', 'Hautes-Pyrénées', 42.975, -0.006, 1500, 1800, SKIINFO('hautacam'), false],
  ['val-dazun', 'Val d’Azun', 'Hautes-Pyrénées', 42.95, -0.21, 1350, 1600, SKIINFO('val-dazun'), false],
  ['campan-payolle', 'Campan Payolle', 'Hautes-Pyrénées', 42.94, 0.29, 1100, 1500, SKIINFO('campan-payolle'), false],
  ['nistos', 'Nistos', 'Hautes-Pyrénées', 42.98, 0.48, 1250, 1600, SKIINFO('nistos'), false],
  ['artouste', 'Artouste', 'Pyrénées-Atlantiques', 42.882, -0.401, 1400, 2100, SKIINFO('artouste'), false],
  ['superbagneres', 'Luchon-Superbagnères', 'Haute-Garonne', 42.76, 0.58, 1440, 2260, SKIINFO('luchon-superbagneres'), false],
  ['mourtis', 'Le Mourtis', 'Haute-Garonne', 42.91, 0.78, 1350, 1850, SKIINFO('le-mourtis'), false],
  ['guzet', 'Guzet', 'Ariège', 42.79, 1.3, 1100, 2100, SKIINFO('guzet'), false],
  ['ax-3-domaines', 'Ax 3 Domaines', 'Ariège', 42.69, 1.77, 1400, 2400, SKIINFO('ax-3-domaines'), false],
  ['beille', 'Plateau de Beille', 'Ariège', 42.745, 1.686, 1790, 1990, SKIINFO('plateau-de-beille'), false],
  ['monts-dolmes', 'Les Monts d’Olmes', 'Ariège', 42.86, 1.79, 1500, 2000, SKIINFO('les-monts-dolmes'), false],
  ['ascou', 'Ascou-Pailhères', 'Ariège', 42.73, 1.92, 1500, 2030, SKIINFO('ascou-pailheres'), false],
  ['mijanes', 'Mijanès-Donezan', 'Ariège', 42.72, 2.02, 1530, 2000, SKIINFO('mijanes-donezan'), false],
  ['camurac', 'Camurac', 'Aude', 42.79, 1.92, 1400, 1800, SKIINFO('camurac'), false],
  ['chioula', 'Le Chioula', 'Ariège', 42.73, 1.82, 1240, 1600, SKIINFO('le-chioula'), false],
  ['etang-de-lers', 'Étang de Lers', 'Ariège', 42.81, 1.38, 1250, 1500, SKIINFO('etang-de-lers'), false],
  ['goulier', 'Goulier', 'Ariège', 42.76, 1.52, 1450, 1650, SKIINFO('goulier'), false],
  ['font-romeu', 'Font-Romeu', 'Pyrénées-Orientales', 42.52, 2.03, 1750, 2213, SKIINFO('font-romeu-pyrenees-2000'), false],
  ['pyrenees-2000', 'Bolquère-Pyrénées 2000', 'Pyrénées-Orientales', 42.509, 2.059, 1700, 2213, SKIINFO('bolquere-pyrenees-2000'), false],
  ['les-angles', 'Les Angles', 'Pyrénées-Orientales', 42.57, 2.07, 1600, 2400, SKIINFO('les-angles'), false],
  ['formigueres', 'Formiguères', 'Pyrénées-Orientales', 42.6, 2.05, 1700, 2350, SKIINFO('formigueres'), false],
  ['puyvalador', 'Puyvalador', 'Pyrénées-Orientales', 42.64, 2.08, 1700, 2400, SKIINFO('puyvalador'), false],
  ['cambre-daze', 'Cambre d’Aze', 'Pyrénées-Orientales', 42.477, 2.093, 1640, 2400, SKIINFO('eyne-cambre-daze'), false],
  ['porte-puymorens', 'Porté-Puymorens', 'Pyrénées-Orientales', 42.54, 1.83, 1600, 2500, SKIINFO('porte-puymorens'), false],
].map(([id, name, area, latitude, longitude, base, top, webcams, npy]) =>
  Object.freeze({ id, name, area, latitude, longitude, base, top, webcams, npy }));

// Lecteurs officiels intégrables (repris des pages webcams N'PY et des sites des stations).
const SK = (path) => `https://www.skaping.com/${path}`;
const VE = (name) => `https://www.vision-environnement.com/live/player/${name}.php`;
const VS = (path, ids) => ids.map((id) => `https://pv.viewsurf.com/${path}?i=${id}`);
const CAMS = {
  cauterets: ['cauterets/cirque-du-lys/panorama', 'cauterets/les-cretes/panoramique', 'cauterets/village/casino', 'cauterets/pontdespagne/video'].map(SK),
  gourette: ['gourette-cirque0', 'gourette-snowkfe0', 'gourette30', 'gourette40', 'gourette50'].map(VE),
  'grand-tourmalet': ['grandtourmalet/coldutourmalet', 'grandtourmalet/lamongie4termes', 'grandtourmalet/lamongievillage', 'grandtourmalet/laquette', 'grandtourmalet/baregestourmalet', 'grandtourmalet/liaison/video', 'grandtourmalet/lamongiepourteilh/video', 'grandtourmalet/baregeslienz/video', 'grandtourmalet/baregestournaboup/video'].map(SK),
  'pierre-saint-martin': ['psm-en0', 'psm-fn0', 'psm-ha0', 'psm-p0', 'psm-palombiere0', 'lpsm-airbag0'].map(VE),
  'luz-ardiden': ['luz-ardiden/sommet-aulian', 'luz-ardiden/aulian', 'luz-ardiden/caperette', 'luz-ardiden/pourtere', 'luz-ardiden/snowpark'].map(SK),
  peyragudes: ['peyragudes/belvedere', 'peyragudes/cap-de-pales', 'peyragudes/les-agudes', 'peyragudes/peyresourde', 'peyragudes/privilege', 'peyragudes/serias', 'peyragudes/serre-doumenge', 'loudenvielle/tour-de-genos'].map(SK),
  'piau-engaly': [
    ...VS('448/Piau-Engaly-2200m', ['MjkyNjo', 'MjkyODo', 'MjkzMDo', 'MjkzMjo', 'Mzg0Njo']),
    ...VS('1630/Piau-Engaly-1850m', ['NjMxODo', 'NjMyMDo', 'NjMyMjo', 'NjMyNDo', 'NjMyNjo', 'NjMyODo']),
  ],
  hautacam: ['https://pv.viewsurf.com/898/Hautacam-Tremassel', 'https://pv.viewsurf.com/930/Hautacam-Cardouet'],
  beille: VS('1698/Vallees-d-Ax-Plateau-de-Beille', ['NjU2NDo', 'NjU2Njo', 'NjU3Mjo', 'NjU3NDo', 'NjU3Njo', 'NjU3ODo']),
  artouste: [VE('artouste0')],
};

export function stationCams(station) {
  return CAMS[station.id] ?? [];
}

/** Nom lisible d'une webcam à partir de l'URL de son lecteur. */
export function camLabel(url) {
  const { pathname } = new URL(url);
  const parts = pathname.split('/').filter((part) => part && part !== 'video' && part !== 'live' && part !== 'player');
  const last = parts.at(-1).replace(/\.php$/, '').replace(/0$/, '');
  return decodeURIComponent(last).replace(/[-_]+/g, ' ');
}

export function findStation(id) {
  return STATIONS.find((station) => station.id === id) ?? null;
}
