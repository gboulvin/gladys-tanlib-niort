// -----------------------------------------------------------------------------
// Dashboard widget (SDK v0.14+, Gladys 5.1+): the network at a glance, plus
// live tiles for the station the user picked in the widget settings.
// -----------------------------------------------------------------------------

import { createLogger, WIDGET_COLORS } from '@gladysassistant/integration-sdk';
import { clearCache, fetchStations } from './gbfs.js';
import { FEATURE } from './devices/station.js';

const logger = createLogger({ name: 'widgets' });

// Widget key, as declared in the manifest `widgets` field.
export const STATION_STATUS_WIDGET = 'station_status';

const REFRESH_ACTION = 'refresh';

async function networkStatus() {
  try {
    const stations = [...(await fetchStations()).values()];
    const open = stations.filter((station) => station.renting);
    const bikes = open.reduce((sum, station) => sum + station.bikes, 0);
    return {
      type: 'status',
      items: [
        {
          label: {
            en: 'Bikes available',
            fr: 'Vélos disponibles',
            de: 'Verfügbare Räder',
            es: 'Bicis disponibles',
          },
          icon: 'bike',
          value: bikes,
          color: bikes > 0 ? WIDGET_COLORS.SUCCESS : WIDGET_COLORS.WARNING,
        },
        {
          label: {
            en: 'Open stations',
            fr: 'Stations ouvertes',
            de: 'Offene Stationen',
            es: 'Estaciones abiertas',
          },
          icon: 'map-pin',
          value: `${open.length}/${stations.length}`,
          color: WIDGET_COLORS.NEUTRAL,
        },
      ],
    };
  } catch (err) {
    logger.error('Widget: Tanlib feed unavailable', err);
    return {
      type: 'status',
      items: [
        {
          label: { en: 'Tanlib feed', fr: 'Flux Tanlib', de: 'Tanlib-Feed', es: 'Feed de Tanlib' },
          icon: 'wifi',
          value: {
            en: 'Unavailable',
            fr: 'Indisponible',
            de: 'Nicht verfügbar',
            es: 'No disponible',
          },
          color: WIDGET_COLORS.DANGER,
        },
      ],
    };
  }
}

export const WIDGETS = {
  [STATION_STATUS_WIDGET]: {
    // `settings.station` is the external_id of the device the user picked.
    async get(gladys, { settings }) {
      logger.debug(`onWidgetGet <- ${STATION_STATUS_WIDGET}`);
      const components = [];
      if (settings?.station) {
        // Device-bound tiles are LIVE: they follow the published states.
        components.push(
          {
            type: 'value',
            label: { en: 'Bikes', fr: 'Vélos', de: 'Räder', es: 'Bicis' },
            icon: 'bike',
            device_feature: `${settings.station}:${FEATURE.BIKES}`,
          },
          {
            type: 'value',
            label: {
              en: 'Free docks',
              fr: 'Bornes libres',
              de: 'Freie Plätze',
              es: 'Anclajes libres',
            },
            icon: 'parking',
            device_feature: `${settings.station}:${FEATURE.DOCKS}`,
          },
        );
      }
      components.push(await networkStatus(), {
        type: 'button',
        label: { en: 'Refresh', fr: 'Actualiser', de: 'Aktualisieren', es: 'Actualizar' },
        icon: 'refresh-cw',
        style: 'secondary',
        action: { key: REFRESH_ACTION },
      });
      return { ttl_seconds: 60, components };
    },

    async action(gladys, { actionKey }) {
      logger.info(`onWidgetAction <- ${STATION_STATUS_WIDGET}.${actionKey}`);
      if (actionKey === REFRESH_ACTION) {
        clearCache();
        return { en: 'Updated.', fr: 'Actualisé.', de: 'Aktualisiert.', es: 'Actualizado.' };
      }
      // Throwing acks the action as failed: the message reaches the user.
      throw new Error(`Unknown widget action: ${actionKey}`);
    },
  },
};

/** Ask the core to re-pull every widget now instead of waiting for the TTL. */
export function refreshWidgets(gladys) {
  for (const key of Object.keys(WIDGETS)) {
    gladys.requestWidgetRefresh(key);
  }
}
