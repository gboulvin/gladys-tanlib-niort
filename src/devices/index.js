// -----------------------------------------------------------------------------
// Device registry: the Tanlib network is the only source, each station is a
// device (see station.js). Dispatch helpers used by index.js, the scene
// actions and the widget.
// -----------------------------------------------------------------------------

import { DEVICE_POLL_FREQUENCIES } from '@gladysassistant/integration-sdk';
import { fetchStations } from '../gbfs.js';
import {
  BIKES_LOW_TRIGGER,
  STATION_FULL_TRIGGER,
  buildDevice,
  buildStates,
  detectEvents,
  stationIdOf,
} from './station.js';

// Every scene trigger key the devices fire: each one must be declared in the
// manifest `scene_triggers` field, or the core answers 404 (see the tests).
export const SCENE_TRIGGER_KEYS = [BIKES_LOW_TRIGGER, STATION_FULL_TRIGGER];

/** Discovery payload: one device per station of the network. */
export async function buildDiscoveredDevices(gladys) {
  const stations = await fetchStations();
  return [...stations.values()].map((station) => buildDevice(gladys, station));
}

// Gladys' poll ticks drift by a few milliseconds: a read due within the next
// half-minute runs now, so a 120 s interval does not slip to 180 s.
const POLL_TOLERANCE_MS = DEVICE_POLL_FREQUENCIES.EVERY_MINUTES / 2;

/**
 * Create the `onPoll` dispatcher: read the station at the refresh interval the
 * user chose (`poll_frequency`, seconds), publish its states, and fire the
 * scene events a crossing produces.
 *
 * Resolves `true` when the station was read, `false` when the poll was
 * skipped (not due, or not one of our devices). A read that throws is retried
 * at the next poll.
 */
export function createPoller() {
  const lastReads = new Map();
  const lastStates = new Map();
  return async function pollDevice(gladys, device, config) {
    const stationId = stationIdOf(gladys, device.external_id);
    if (stationId === undefined) {
      return false;
    }
    const now = Date.now();
    const lastRead = lastReads.get(stationId);
    if (
      lastRead !== undefined &&
      now - lastRead < config.poll_frequency * 1000 - POLL_TOLERANCE_MS
    ) {
      return false;
    }
    const station = (await fetchStations()).get(stationId);
    if (!station) {
      throw new Error(`Station ${stationId} is no longer in the Tanlib feed`);
    }
    await gladys.publishStates(buildStates(gladys, station));
    for (const { key, data } of detectEvents(gladys, station, lastStates.get(stationId), config)) {
      await gladys.publishSceneEvent(key, data);
    }
    lastStates.set(stationId, station);
    lastReads.set(stationId, now);
    return true;
  };
}
