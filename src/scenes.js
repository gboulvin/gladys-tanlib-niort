// -----------------------------------------------------------------------------
// Scene actions, declared in the manifest `scene_actions` and registered by
// index.js with `gladys.onSceneAction(key, ...)`. They resolve the declared
// scalar `outputs`; throwing fails this action only.
//
// Scene TRIGGERS are fired by the poller, see src/devices/station.js.
// -----------------------------------------------------------------------------

import { createLogger } from '@gladysassistant/integration-sdk';
import { fetchStations } from './gbfs.js';
import { stationIdOf } from './devices/station.js';

const logger = createLogger({ name: 'scenes' });

export const SCENE_ACTIONS = {
  // Fresh availability of one station, for the next actions of the scene.
  async get_station_availability(gladys, { fields }) {
    logger.info(`Scene action get_station_availability <- ${fields.device}`);
    const stationId = stationIdOf(gladys, fields.device);
    const station = stationId && (await fetchStations({ force: true })).get(stationId);
    if (!station) {
      throw new Error(`Unknown Tanlib station: ${fields.device}`);
    }
    return {
      name: station.name,
      bikes: station.bikes,
      docks: station.docks,
      renting: station.renting,
    };
  },
};
