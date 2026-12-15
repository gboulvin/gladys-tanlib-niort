// -----------------------------------------------------------------------------
// Device type: BIKE STATION. One Gladys device per Tanlib self-service bike
// station, discovered from the live GBFS feed (src/gbfs.js).
//
// The platform id is the GBFS `station_id`, never the name (names change).
// -----------------------------------------------------------------------------

import {
  DEVICE_FEATURE_CATEGORIES,
  DEVICE_FEATURE_TYPES,
  DEVICE_POLL_FREQUENCIES,
} from '@gladysassistant/integration-sdk';

export const DEVICE_TYPE = 'station';

export const FEATURE = { BIKES: 'bikes', DOCKS: 'docks' };

// Keys of the manifest `scene_triggers`.
export const BIKES_LOW_TRIGGER = 'bikes_low';
export const STATION_FULL_TRIGGER = 'station_full';

export function deviceExternalId(gladys, stationId) {
  return gladys.externalIds(DEVICE_TYPE, stationId).device;
}

/** The station id behind a device external_id, or undefined if it is not ours. */
export function stationIdOf(gladys, externalId) {
  const prefix = deviceExternalId(gladys, '');
  return externalId?.startsWith(prefix) ? externalId.slice(prefix.length) : undefined;
}

export function buildDevice(gladys, station) {
  const ids = gladys.externalIds(DEVICE_TYPE, station.id);
  const capacity = Math.max(station.capacity, station.bikes + station.docks, 1);
  const counter = (name, key) => ({
    name,
    external_id: ids.feature(key),
    category: DEVICE_FEATURE_CATEGORIES.COUNTER_SENSOR,
    type: DEVICE_FEATURE_TYPES.SENSOR.INTEGER,
    min: 0,
    max: capacity,
    read_only: true,
    has_feedback: false,
    keep_history: true,
  });
  return {
    name: `Tanlib ${station.name}`,
    external_id: ids.device,
    // Gladys polls once a minute; the user's own interval is applied by the
    // poller (see createPoller).
    should_poll: true,
    poll_frequency: DEVICE_POLL_FREQUENCIES.EVERY_MINUTES,
    features: [counter('Available bikes', FEATURE.BIKES), counter('Free docks', FEATURE.DOCKS)],
  };
}

export function buildStates(gladys, station) {
  const ids = gladys.externalIds(DEVICE_TYPE, station.id);
  return [
    { device_feature_external_id: ids.feature(FEATURE.BIKES), state: station.bikes },
    { device_feature_external_id: ids.feature(FEATURE.DOCKS), state: station.docks },
  ];
}

/**
 * Scene events a new reading triggers, compared to the previous one. Only
 * CROSSINGS fire (a station staying low does not fire every poll), and the
 * very first reading only records the state.
 * @returns {{ key: string, data: object }[]}
 */
export function detectEvents(gladys, station, previous, config) {
  if (!previous) {
    return [];
  }
  const data = {
    device: deviceExternalId(gladys, station.id),
    station: station.name,
    bikes: station.bikes,
    docks: station.docks,
  };
  const events = [];
  const threshold = config.low_bikes_threshold;
  if (station.bikes <= threshold && previous.bikes > threshold) {
    events.push({ key: BIKES_LOW_TRIGGER, data });
  }
  if (station.docks === 0 && previous.docks > 0) {
    events.push({ key: STATION_FULL_TRIGGER, data });
  }
  return events;
}
