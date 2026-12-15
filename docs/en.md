# Tanlib Niort

Live availability of the Tanlib self-service bikes in Niort: bikes and free docks of every station.

## Installation

1. In Gladys, open **Integrations**, then the external integrations store.
2. Search for **Tanlib Niort** and click **Install**.
3. Wait for the container to start: the integration shows up in the list.

## Configuration

The integration reads the public Tanlib bike feed (cloud, no account, no API key, France only). In the **Configuration** tab, set the refresh interval (one minute minimum) and the “few bikes” threshold, then use **Test the Tanlib feed** to check the connection.

## Usage

Run a scan: every station of the network is offered as a device with two sensors, **Available bikes** and **Free docks**. Add the stations you use to your dashboards.

## Scenes and dashboards

**Triggers**: _Few bikes left at a station_ (a station drops to the threshold or below) and _Station full_ (no free dock left). Both can be filtered on one station and expose the station name, bikes and docks as variables. **Action**: _Get a station's availability_ returns the name, bikes, docks and whether the station is open. **Widget**: _Tanlib bike stations_ shows the live bikes and docks of the station chosen in its settings, plus the network totals.

## Help

A question or a problem? Ask on the [Gladys community forum](https://community.gladysassistant.com) or open an issue on the [GitHub repository](https://github.com/gboulvin/gladys-tanlib-niort/issues).
