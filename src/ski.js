import { STATIONS, camLabel, stationCams } from './stations.js';
import {
  dailyLabel,
  formatHour,
  formatTemp,
  formatWind,
  getWeather,
  visibilityQuality,
  windUnit,
} from './weather.js';
import { weatherIcon } from './icons.js';
import { escapeHtml, statCard, valueWithUnit } from './view.js';

const cm = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 });

function num(value) {
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

function cmText(value) {
  const n = num(value);
  return n === null ? '—' : cm.format(Math.round(n));
}

/** Verdict skieur pour une journée (valeurs au sommet). Le plus marquant gagne. */
export function dayAlert({ snow, gusts, code }) {
  if (snow >= 2 && gusts >= 60) return { key: 'blizzard', label: 'Blizzard' };
  if (gusts >= 80) return { key: 'storm', label: 'Tempête' };
  if (snow >= 15) return { key: 'powder', label: 'Grosse chute' };
  if (snow >= 5) return { key: 'snow', label: 'Neige fraîche' };
  if (snow >= 1) return { key: 'flurry', label: 'Quelques flocons' };
  if (code <= 1 && gusts < 40) return { key: 'sunny', label: 'Grand beau' };
  return null;
}

/** Heure de blizzard : neige qui tombe + rafales fortes. */
export function isBlizzardHour(snowfall, gusts) {
  return snowfall >= 0.3 && gusts >= 50;
}

function daySummary(daily, index) {
  return {
    snow: num(daily.snowfall_sum?.[index]) ?? 0,
    rain: num(daily.rain_sum?.[index]) ?? 0,
    gusts: num(daily.wind_gusts_10m_max?.[index]) ?? 0,
    code: num(daily.weather_code?.[index]) ?? 3,
    max: num(daily.temperature_2m_max?.[index]),
    min: num(daily.temperature_2m_min?.[index]),
  };
}

function alertBadge(alert) {
  return alert ? `<span class="ski-badge ski-badge--${alert.key}">${alert.label}</span>` : '';
}

function npyBadge(station) {
  return station.npy ? '<span class="ski-badge ski-badge--npy">N’PY</span>' : '';
}

function webcamLink(station, extraClass = '') {
  return `<a class="button button--ghost button--small ${extraClass}" href="${escapeHtml(station.webcams)}" target="_blank" rel="noreferrer">
    Webcams<span class="visually-hidden"> de ${escapeHtml(station.name)} (nouvel onglet)</span> ↗
  </a>`;
}

function sum(values, from, to) {
  return values.slice(from, to).reduce((total, value) => total + (num(value) ?? 0), 0);
}

/* ————— Vue d’ensemble ————— */

export function skiListView({ data, filter, units }) {
  const rows = STATIONS.map((station, index) => ({ station, forecast: data[index] ?? {} }))
    .filter(({ station }) => filter !== 'npy' || station.npy);

  const totals = rows.map(({ station, forecast }) => ({
    station,
    snow: sum(forecast.daily?.snowfall_sum ?? [], 0, 7),
  })).sort((a, b) => b.snow - a.snow);

  const best = totals[0];
  const blizzards = rows.filter(({ forecast }) =>
    (forecast.daily?.time ?? []).some((_, i) => dayAlert(daySummary(forecast.daily, i))?.key === 'blizzard')).length;

  const filterButton = (value, label) => `<button class="units__button${filter === value ? ' is-active' : ''}"
    type="button" data-action="ski-filter" data-filter="${value}" aria-pressed="${filter === value}">${label}</button>`;

  const cards = rows.map(({ station, forecast }) => skiCard(station, forecast, units)).join('');

  return `<section class="hero ski-hero">
    <p class="hero__eyebrow"><span>Pyrénées</span><span class="hero__dot" aria-hidden="true"></span><span>${rows.length} stations</span></p>
    <h1 class="hero__city">Spécial ski</h1>
    <p class="hero__condition">Neige, vent et blizzard sur 7 jours, au sommet des pistes.</p>
    <p class="hero__meta">
      ${best && best.snow >= 1
        ? `<span>Le plus de neige : <strong>${escapeHtml(best.station.name)}</strong> (${cmText(best.snow)} cm sur 7 j)</span>`
        : '<span>Pas de chute de neige notable prévue sur 7 jours.</span>'}
      ${blizzards ? `<span class="hero__dot" aria-hidden="true"></span><span><strong>${blizzards}</strong> station${blizzards > 1 ? 's' : ''} avec risque de blizzard</span>` : ''}
    </p>
    <div class="units ski-filter" role="group" aria-label="Filtrer les stations">
      ${filterButton('all', 'Toutes')}${filterButton('npy', 'N’PY')}
    </div>
  </section>
  <section class="ski-grid" aria-label="Stations de ski">${cards}</section>`;
}

function skiCard(station, forecast, units) {
  const daily = forecast.daily ?? {};
  const current = forecast.current ?? {};
  const days = (daily.time ?? []).slice(0, 7);
  const info = getWeather(current.weather_code);
  const depth = num(current.snow_depth);
  const maxSnow = Math.max(5, ...days.map((_, i) => num(daily.snowfall_sum?.[i]) ?? 0));

  const bars = days.map((time, i) => {
    const day = daySummary(daily, i);
    const alert = dayAlert(day);
    const height = Math.round((day.snow / maxSnow) * 100);
    return `<li class="snow-bars__day" title="${dailyLabel(time, i).name} : ${cmText(day.snow)} cm${alert ? ` · ${alert.label}` : ''}">
      <span class="snow-bars__value">${day.snow >= 1 ? cmText(day.snow) : ''}</span>
      <span class="snow-bars__track"><span class="snow-bars__fill${alert?.key === 'blizzard' ? ' is-blizzard' : ''}" style="height:${height}%"></span></span>
      <span class="snow-bars__label">${dailyLabel(time, i).short.slice(0, 3)}</span>
    </li>`;
  }).join('');

  const nextAlert = days.map((_, i) => dayAlert(daySummary(daily, i))).find(Boolean);

  return `<article class="ski-card">
    <a class="ski-card__link" href="#ski/${station.id}" aria-label="Détails de ${escapeHtml(station.name)}"></a>
    <header class="ski-card__head">
      <div>
        <h2 class="ski-card__name">${escapeHtml(station.name)} ${npyBadge(station)}</h2>
        <p class="ski-card__area">${escapeHtml(station.area)} · ${station.base}–${station.top} m</p>
      </div>
      <span class="ski-card__icon" title="${info.label}">${weatherIcon(info.icon, Number(current.is_day) !== 0)}</span>
    </header>
    <div class="ski-card__facts">
      <span><strong>${formatTemp(num(current.temperature_2m), units)}</strong> au sommet</span>
      <span><strong>${depth === null ? '—' : cmText(depth * 100)} cm</strong> au sol</span>
      <span><strong>${formatWind(num(current.wind_gusts_10m), units)}</strong> ${windUnit(units)} rafales</span>
    </div>
    <ol class="snow-bars" aria-label="Neige fraîche prévue par jour, en centimètres">${bars}</ol>
    <footer class="ski-card__foot">
      ${alertBadge(nextAlert)}
      ${webcamLink(station, 'ski-card__cam')}
    </footer>
  </article>`;
}

/* ————— Webcams ————— */

function webcamsView(station, images) {
  const players = stationCams(station);
  const names = players.map(camLabel);
  const items = players.length
    ? players.map((url, i) => {
      const name = names.filter((n) => n === names[i]).length > 1 ? `${names[i]} ${i + 1}` : names[i];
      return `<figure class="webcam">
        <div class="webcam__frame">
          <iframe src="${escapeHtml(url)}" title="Webcam ${escapeHtml(station.name)} : ${escapeHtml(name)}"
            loading="lazy" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>
        </div>
        <figcaption>${escapeHtml(name)}</figcaption>
      </figure>`;
    })
    : images.map((cam) => `<figure class="webcam">
        <a class="webcam__frame" href="${escapeHtml(cam.image)}" target="_blank" rel="noreferrer">
          <img src="${escapeHtml(cam.thumb)}" alt="Webcam ${escapeHtml(station.name)} : ${escapeHtml(cam.title)}" loading="lazy" referrerpolicy="no-referrer">
        </a>
        <figcaption>${escapeHtml(cam.title)} <small>· ${camAge(cam.date)}</small></figcaption>
      </figure>`);

  return `<section class="panel" aria-labelledby="ski-cams-title">
    <div class="panel__head">
      <h2 id="ski-cams-title">Webcams</h2>
      ${webcamLink(station)}
    </div>
    ${items.length
      ? `<div class="webcams">${items.join('')}</div>`
      : '<p class="panel__empty">Pas de webcam intégrable pour cette station : ouvrez la page webcams ci-dessus.</p>'}
  </section>`;
}

function camAge(iso) {
  const hours = (Date.now() - Date.parse(iso)) / 3_600_000;
  if (!Number.isFinite(hours)) return '';
  if (hours < 1) return 'il y a moins d’une heure';
  if (hours < 48) return `il y a ${Math.round(hours)} h`;
  return `il y a ${Math.round(hours / 24)} jours`;
}

/* ————— Détail d’une station ————— */

export function skiStationView({ station, data, images = [], units }) {
  const [base, top] = data;
  const current = top.current ?? {};
  const info = getWeather(current.weather_code);
  const hourly = top.hourly ?? {};
  const times = hourly.time ?? [];
  let start = times.findIndex((time) => time.slice(0, 13) === String(current.time ?? '').slice(0, 13));
  if (start < 0) start = 0;

  const snow24 = sum(hourly.snowfall ?? [], start, start + 24);
  const snow72 = sum(hourly.snowfall ?? [], start, start + 72);
  const freezing = num(hourly.freezing_level_height?.[start]);
  const depthTop = num(current.snow_depth);
  const depthBase = num(base.current?.snow_depth);

  return `<section class="hero">
    <p class="hero__eyebrow">
      <a class="ski-back" href="#ski">← Toutes les stations</a>
      <span class="hero__dot" aria-hidden="true"></span><span>${escapeHtml(station.area)}</span>
    </p>
    <div class="hero__place">
      <h1 class="hero__city">${escapeHtml(station.name)}</h1>
      ${npyBadge(station)}
    </div>
    <p class="hero__condition">${info.label} au sommet · ${station.top} m</p>
    <div class="hero__temperature" role="img" aria-label="${formatTemp(num(current.temperature_2m), units)} au sommet">
      <span class="hero__temp-value">${formatTemp(num(current.temperature_2m), units, { degree: false })}</span>
      <span class="hero__temp-degree" aria-hidden="true">°</span>
    </div>
    <p class="hero__meta">
      <span>Ressenti <strong>${formatTemp(num(current.apparent_temperature), units)}</strong></span>
      <span class="hero__dot" aria-hidden="true"></span>
      <span>En bas (${station.base} m) <strong>${formatTemp(num(base.current?.temperature_2m), units)}</strong></span>
    </p>
  </section>

  ${webcamsView(station, images)}

  <section class="stats" aria-label="Conditions de ski">
    ${statCard({
      label: 'Neige au sol',
      icon: 'humidity',
      main: valueWithUnit(depthTop === null ? '—' : cmText(depthTop * 100), 'cm'),
      sub: `En haut · ${depthBase === null ? '—' : cmText(depthBase * 100)} cm en bas (modèle)`,
    })}
    ${statCard({
      label: 'Neige fraîche',
      icon: 'humidity',
      main: valueWithUnit(cmText(snow24), 'cm'),
      sub: `24 prochaines heures · ${cmText(snow72)} cm sur 72 h`,
    })}
    ${statCard({
      label: 'Rafales',
      icon: 'wind',
      main: valueWithUnit(formatWind(num(current.wind_gusts_10m), units), windUnit(units)),
      sub: `Vent moyen ${formatWind(num(current.wind_speed_10m), units)} ${windUnit(units)} au sommet`,
    })}
    ${statCard({
      label: 'Isotherme 0 °C',
      icon: 'pressure',
      main: valueWithUnit(freezing === null ? '—' : cm.format(Math.round(freezing / 50) * 50), 'm'),
      sub: freezing === null ? 'Indisponible'
        : freezing < station.base ? 'Sous le domaine : neige jusqu’en bas'
        : freezing < station.top ? 'Dans le domaine : neige lourde en bas' : 'Au-dessus du domaine : redoux',
    })}
    ${statCard({
      label: 'Visibilité',
      icon: 'visibility',
      main: valueWithUnit(num(current.visibility) === null ? '—' : cm.format(Math.round(current.visibility / 100) / 10), 'km'),
      sub: `${visibilityQuality(num(current.visibility))} au sommet`,
    })}
    ${statCard({
      label: 'Domaine',
      icon: 'sun',
      main: valueWithUnit(`${station.base}–${station.top}`, 'm'),
      sub: `Dénivelé ${station.top - station.base} m`,
    })}
  </section>

  <section class="panel" aria-labelledby="ski-days-title">
    <div class="panel__head">
      <h2 id="ski-days-title">7 jours · neige en haut / en bas</h2>
      <span class="panel__hint">cm · rafales max</span>
    </div>
    ${skiDaysView(base, top, units)}
  </section>

  <section class="panel" aria-labelledby="ski-hours-title">
    <div class="panel__head">
      <h2 id="ski-hours-title">72 heures au sommet</h2>
      <span class="panel__hint">Toutes les 3 h</span>
    </div>
    ${skiHoursView(hourly, start, units)}
  </section>`;
}

function skiDaysView(base, top, units) {
  const times = (top.daily?.time ?? []).slice(0, 7);
  const rows = times.map((time, i) => {
    const up = daySummary(top.daily, i);
    const low = daySummary(base.daily ?? {}, i);
    const label = dailyLabel(time, i);
    const info = getWeather(up.code);
    const lowText = low.rain >= 1 && low.snow < 1 ? `pluie ${cmText(low.rain)} mm` : `${cmText(low.snow)} cm`;
    return `<div class="ski-day${i === 0 ? ' is-today' : ''}" role="listitem">
      <span class="ski-day__name">${label.name}<small>${label.date}</small></span>
      <span class="day-icon">${weatherIcon(info.icon, true)}<span class="visually-hidden">${info.label}</span></span>
      <span class="ski-day__snow"><strong>${cmText(up.snow)} cm</strong><small>bas : ${lowText}</small></span>
      <span class="ski-day__temp">${formatTemp(up.min, units)} / ${formatTemp(up.max, units)}</span>
      <span class="ski-day__wind">${formatWind(up.gusts, units)} ${windUnit(units)}</span>
      <span class="ski-day__alert">${alertBadge(dayAlert(up))}</span>
    </div>`;
  }).join('');
  return `<div class="ski-days" role="list">${rows}</div>`;
}

function skiHoursView(hourly, start, units) {
  const cards = [];
  for (let i = start; i < Math.min(start + 72, hourly.time?.length ?? 0); i += 3) {
    const snowfall = sum(hourly.snowfall ?? [], i, i + 3);
    const gusts = Math.max(...[0, 1, 2].map((k) => num(hourly.wind_gusts_10m?.[i + k]) ?? 0));
    const info = getWeather(hourly.weather_code?.[i]);
    const blizzard = isBlizzardHour(snowfall / 3, gusts);
    cards.push(`<article class="hour-card${i === start ? ' is-now' : ''}${blizzard ? ' is-blizzard' : ''}">
      <span class="hour-card__time">${i === start ? 'Maint.' : formatHour(hourly.time[i])}</span>
      <span class="hour-card__icon">${weatherIcon(info.icon, Number(hourly.is_day?.[i]) !== 0)}</span>
      <span class="hour-card__temp">${formatTemp(num(hourly.temperature_2m?.[i]), units)}</span>
      <span class="hour-card__precip${snowfall < 0.5 ? ' is-zero' : ''}">❄ ${cmText(snowfall)} cm</span>
      <span class="hour-card__precip is-zero">${formatWind(gusts, units)} ${windUnit(units)}</span>
      ${blizzard ? '<span class="ski-badge ski-badge--blizzard">Blizzard</span>' : ''}
    </article>`);
  }
  return cards.length
    ? `<div class="hourly-scroll" tabindex="0" role="region" aria-label="Prévisions sur 72 heures au sommet">${cards.join('')}</div>`
    : '<p class="panel__empty">Prévisions horaires indisponibles.</p>';
}
