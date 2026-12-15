import { test } from 'node:test';
import assert from 'node:assert/strict';
import { clearCache, fetchStations, mergeStations } from '../src/gbfs.js';
import { mockFeed } from './helpers/feed.js';

test('stations merge the information and the live status', async (t) => {
  mockFeed(t);
  const stations = await fetchStations();
  assert.equal(stations.size, 2);
  assert.deepEqual(
    { ...stations.get('stn_a') },
    {
      id: 'stn_a',
      name: 'BESSINES MAIRIE',
      capacity: 8,
      lat: 46.3,
      lon: -0.46,
      bikes: 5,
      docks: 3,
      renting: true,
      returning: true,
    },
  );
});

test('the network is cached briefly, and `force` bypasses the cache', async (t) => {
  const feed = mockFeed(t);
  await fetchStations();
  const calls = feed.calls.length;
  await fetchStations();
  assert.equal(feed.calls.length, calls, 'served from the cache');
  await fetchStations({ force: true });
  assert.ok(feed.calls.length > calls, 'forced read');
});

test('an HTTP error is propagated', async (t) => {
  const feed = mockFeed(t);
  feed.failing = true;
  await assert.rejects(fetchStations(), /HTTP 503/);
  clearCache();
});

test('GBFS v2 plain names and a station without status are read', () => {
  const stations = mergeStations(
    { data: { stations: [{ station_id: 's1', name: 'Gare', capacity: 6 }] } },
    { data: { stations: [] } },
  );
  assert.equal(stations.get('s1').name, 'Gare');
  assert.equal(stations.get('s1').renting, false, 'no live status: not working');
});
