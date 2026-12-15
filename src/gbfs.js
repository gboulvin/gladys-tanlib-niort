// -----------------------------------------------------------------------------
// Driver for the Tanlib (Niort) self-service bike network: a public GBFS feed
// published by Ecovelo, no account and no API key. Cloud only.
//
// GBFS v3 names a station with a list of `{ language, text }`, v2 with a plain
// string: both are read. The station list and the live status are two feeds,
// joined here on `station_id`.
// -----------------------------------------------------------------------------

import { createLogger } from '@gladysassistant/integration-sdk';

const logger = createLogger({ name: 'gbfs' });

export const DISCOVERY_URL = 'https://api.gbfs.ecovelo.mobi/tanlib/gbfs.json';

// Fallback when the discovery document lacks a feed.
const FALLBACK_FEEDS = {
  station_information: 'https://api.gbfs.v3.0.ecovelo.mobi/tanlib/station_information.json',
  station_status: 'https://api.gbfs.v3.0.ecovelo.mobi/tanlib/station_status.json',
};

// Every device of the network polls at the same time: one fetch serves them all.
const CACHE_TTL_MS = 30_000;
const REQUEST_TIMEOUT_MS = 10_000;

let cache = null;

async function getJson(url) {
  logger.debug('GBFS request ->', url);
  const response = await fetch(url, { signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS) });
  if (!response.ok) {
    throw new Error(`Tanlib GBFS HTTP ${response.status}`);
  }
  return response.json();
}

// v3: data.feeds = [{ name, url }]; v2: data.<lang>.feeds.
function feedUrls(discovery) {
  const data = discovery?.data ?? {};
  const feeds = Array.isArray(data.feeds) ? data.feeds : (Object.values(data)[0]?.feeds ?? []);
  const urls = { ...FALLBACK_FEEDS };
  for (const feed of feeds) {
    if (feed.name in FALLBACK_FEEDS && typeof feed.url === 'string') {
      urls[feed.name] = feed.url;
    }
  }
  return urls;
}

function stationName(name, id) {
  if (typeof name === 'string') {
    return name;
  }
  if (Array.isArray(name)) {
    const french = name.find((entry) => entry.language === 'fr') ?? name[0];
    if (french?.text) {
      return french.text;
    }
  }
  return id;
}

/**
 * Merge the two feeds into stations.
 * @returns {Map<string, object>} station id -> station
 */
export function mergeStations(information, status) {
  const statuses = new Map((status?.data?.stations ?? []).map((s) => [s.station_id, s]));
  const stations = new Map();
  for (const info of information?.data?.stations ?? []) {
    const live = statuses.get(info.station_id) ?? {};
    stations.set(info.station_id, {
      id: info.station_id,
      name: stationName(info.name, info.station_id),
      capacity: Number(info.capacity ?? 0),
      lat: info.lat,
      lon: info.lon,
      bikes: Number(live.num_vehicles_available ?? live.num_bikes_available ?? 0),
      docks: Number(live.num_docks_available ?? 0),
      // A station without live status is treated as not working.
      renting: Boolean(live.is_installed && live.is_renting),
      returning: Boolean(live.is_installed && live.is_returning),
    });
  }
  return stations;
}

/**
 * Read the whole network.
 * @param {{ force?: boolean }} [options] `force` skips the short cache
 * @returns {Promise<Map<string, object>>} station id -> station
 */
export async function fetchStations({ force = false } = {}) {
  const now = Date.now();
  if (!force && cache && now - cache.at < CACHE_TTL_MS) {
    return cache.stations;
  }
  const urls = feedUrls(await getJson(DISCOVERY_URL));
  const [information, status] = await Promise.all([
    getJson(urls.station_information),
    getJson(urls.station_status),
  ]);
  const stations = mergeStations(information, status);
  cache = { at: now, stations };
  return stations;
}

/** Forget the cached network (tests, manual refresh). */
export function clearCache() {
  cache = null;
}
