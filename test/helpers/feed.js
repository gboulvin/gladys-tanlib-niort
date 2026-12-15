// Fake Tanlib GBFS feed: tests never touch the network.
import { DISCOVERY_URL, clearCache } from '../../src/gbfs.js';

const INFORMATION_URL = 'https://feeds.test/station_information.json';
const STATUS_URL = 'https://feeds.test/station_status.json';

export const STATIONS = [
  { id: 'stn_a', name: 'BESSINES MAIRIE', capacity: 8, bikes: 5, docks: 3 },
  { id: 'stn_b', name: 'MOULIN DU MILIEU', capacity: 20, bikes: 0, docks: 20 },
];

/**
 * Mock `fetch` with a mutable state: `feed.stations` can be edited between
 * two polls. Returns `{ stations, calls }`.
 */
export function mockFeed(t, stations = STATIONS.map((s) => ({ ...s }))) {
  clearCache();
  const feed = { stations, calls: [], failing: false };
  t.mock.method(globalThis, 'fetch', async (url) => {
    feed.calls.push(String(url));
    if (feed.failing) {
      return new Response('boom', { status: 503 });
    }
    const bodies = {
      [DISCOVERY_URL]: {
        data: {
          feeds: [
            { name: 'station_information', url: INFORMATION_URL },
            { name: 'station_status', url: STATUS_URL },
          ],
        },
      },
      [INFORMATION_URL]: {
        data: {
          stations: feed.stations.map((s) => ({
            station_id: s.id,
            name: [{ language: 'fr', text: s.name }],
            capacity: s.capacity,
            lat: 46.3,
            lon: -0.46,
          })),
        },
      },
      [STATUS_URL]: {
        data: {
          stations: feed.stations.map((s) => ({
            station_id: s.id,
            is_installed: true,
            is_renting: s.renting ?? true,
            is_returning: true,
            num_vehicles_available: s.bikes,
            num_docks_available: s.docks,
          })),
        },
      },
    };
    return Response.json(bodies[String(url)]);
  });
  return feed;
}
