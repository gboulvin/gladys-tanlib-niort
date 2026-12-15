// Manifest actions: buttons of the Configuration screen, keyed by the action
// `key` declared in gladys-assistant-integration.json.

import { fetchStations } from './gbfs.js';

export const ACTIONS = {
  // Live request to the feed: tells the user the network is reachable.
  async test_connection() {
    const stations = await fetchStations({ force: true });
    const open = [...stations.values()].filter((station) => station.renting).length;
    return {
      en: `Tanlib feed OK: ${stations.size} stations, ${open} open.`,
      fr: `Flux Tanlib OK : ${stations.size} stations, ${open} ouvertes.`,
      de: `Tanlib-Feed OK: ${stations.size} Stationen, ${open} geöffnet.`,
      es: `Feed de Tanlib OK: ${stations.size} estaciones, ${open} abiertas.`,
    };
  },
};
