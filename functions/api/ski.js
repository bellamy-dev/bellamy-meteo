import { apiError, proxyJson } from './_lib.js';
import { STATIONS, findStation } from '../../src/stations.js';

const FORECAST_ENDPOINT = 'https://api.open-meteo.com/v1/forecast';
const DAILY = 'weather_code,temperature_2m_max,temperature_2m_min,snowfall_sum,rain_sum,wind_gusts_10m_max,sunrise,sunset';
const CURRENT = 'temperature_2m,apparent_temperature,weather_code,is_day,snow_depth,wind_speed_10m,wind_gusts_10m,wind_direction_10m,visibility';
const HOURLY = 'temperature_2m,weather_code,is_day,snowfall,rain,wind_gusts_10m,visibility,freezing_level_height,snow_depth';

// GET /api/ski → toutes les stations (au sommet) ; GET /api/ski?station=id → bas et haut de la station, avec l'horaire.
export async function onRequestGet(context) {
  const id = new URL(context.request.url).searchParams.get('station');
  const station = id ? findStation(id) : null;
  if (id && !station) return apiError(404, 'Station inconnue.');

  // Plusieurs points dans une seule requête Open-Meteo : la réponse est un tableau dans le même ordre.
  const points = station
    ? [{ ...station, elevation: station.base }, { ...station, elevation: station.top }]
    : STATIONS.map((item) => ({ ...item, elevation: item.top }));

  const upstream = new URL(FORECAST_ENDPOINT);
  upstream.searchParams.set('latitude', points.map((p) => p.latitude).join(','));
  upstream.searchParams.set('longitude', points.map((p) => p.longitude).join(','));
  upstream.searchParams.set('elevation', points.map((p) => p.elevation).join(','));
  upstream.searchParams.set('timezone', 'Europe/Paris');
  upstream.searchParams.set('forecast_days', '7');
  upstream.searchParams.set('current', CURRENT);
  upstream.searchParams.set('daily', DAILY);
  if (station) upstream.searchParams.set('hourly', HOURLY);

  return proxyJson(context, upstream);
}
