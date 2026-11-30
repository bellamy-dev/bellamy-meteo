import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dayAlert, isBlizzardHour } from '../src/ski.js';
import { STATIONS } from '../src/stations.js';

test('verdicts du jour', () => {
  assert.equal(dayAlert({ snow: 10, gusts: 70, code: 75 }).key, 'blizzard');
  assert.equal(dayAlert({ snow: 0, gusts: 90, code: 3 }).key, 'storm');
  assert.equal(dayAlert({ snow: 20, gusts: 30, code: 75 }).key, 'powder');
  assert.equal(dayAlert({ snow: 0, gusts: 10, code: 0 }).key, 'sunny');
  assert.equal(dayAlert({ snow: 0, gusts: 50, code: 3 }), null);
});

test('heure de blizzard', () => {
  assert.equal(isBlizzardHour(1, 60), true);
  assert.equal(isBlizzardHour(0, 90), false);
});

test('stations : ids uniques, altitudes cohérentes, 7 N’PY', () => {
  assert.equal(new Set(STATIONS.map((s) => s.id)).size, STATIONS.length);
  for (const s of STATIONS) assert.ok(s.base < s.top && s.latitude > 42.3 && s.latitude < 43.1, s.id);
  assert.equal(STATIONS.filter((s) => s.npy).length, 7);
});

test('lecture des webcams skiinfo', async () => {
  const { parseWebcams } = await import('../functions/api/webcams.js');
  const img = '<img src="https://ots-webcams.s3.amazonaws.com/1864/24463/2026-11-30_1534/la.jpg" alt="L&#x27;arrivée" loading="lazy"/>';
  const cams = parseWebcams(img + img);
  assert.equal(cams.length, 1);
  assert.equal(cams[0].image, 'https://ots-webcams.s3.amazonaws.com/1864/24463/2026-11-30_1534/xl.jpg');
  assert.equal(cams[0].title, 'L\'arrivée');
  assert.equal(cams[0].date, '2026-11-30T15:34:00Z');
});
