import { apiError, coordinateFromQuery, proxyJson } from './_lib.js';

const FORECAST_ENDPOINT = 'https://api.open-meteo.com/v1/forecast';

export async function onRequestGet(context) {
  const { request } = context;
  const searchParams = new URL(request.url).searchParams;

  const latitude = coordinateFromQuery(searchParams.get('lat'), -90, 90);
  const longitude = coordinateFromQuery(searchParams.get('lon'), -180, 180);

  if (latitude === null || longitude === null) {
    return apiError(400, 'Des coordonnées « lat » et « lon » valides sont requises.');
  }

  const upstream = new URL(FORECAST_ENDPOINT);
  upstream.searchParams.set('latitude', latitude.toFixed(4));
  upstream.searchParams.set('longitude', longitude.toFixed(4));
  upstream.searchParams.set('timezone', 'auto');
  upstream.searchParams.set('forecast_days', '7');
  upstream.searchParams.set(
    'current',
    'temperature_2m,apparent_temperature,relative_humidity_2m,is_day,weather_code,wind_speed_10m,wind_direction_10m,pressure_msl,visibility,precipitation,cloud_cover',
  );
  upstream.searchParams.set(
    'hourly',
    'temperature_2m,weather_code,precipitation_probability,is_day',
  );
  upstream.searchParams.set(
    'daily',
    'weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max,precipitation_probability_max',
  );
  upstream.searchParams.set('temperature_unit', 'celsius');
  upstream.searchParams.set('wind_speed_unit', 'kmh');
  upstream.searchParams.set('precipitation_unit', 'mm');

  return proxyJson(context, upstream);
}
