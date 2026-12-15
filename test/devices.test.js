import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { buildDiscoveredDevices, createPoller } from '../src/devices/index.js';
import { buildDevice, stationIdOf } from '../src/devices/station.js';
import { fetchStations } from '../src/gbfs.js';
import { normalizeConfig } from '../src/config.js';
import { mockFeed } from './helpers/feed.js';

const config = normalizeConfig();

test('Gladys accepts the discovery payload: one device per station', async (t) => {
  mockFeed(t);
  const gladys = createFakeGladys();
  const devices = await buildDiscoveredDevices(gladys);
  await gladys.publishDiscoveredDevices(devices);
  assert.equal(gladys.fake.discoveredDevices.length, 2);
});

test('every feature carries the columns Gladys needs to create it', async (t) => {
  mockFeed(t);
  for (const device of await buildDiscoveredDevices(createFakeGladys())) {
    assert.ok(device.features.length > 0);
    for (const feature of device.features) {
      for (const column of ['name', 'min', 'max', 'read_only', 'has_feedback']) {
        assert.notEqual(feature[column], undefined, `${feature.external_id}.${column}`);
        assert.notEqual(feature[column], null, `${feature.external_id}.${column}`);
      }
      assert.ok(feature.min <= feature.max);
    }
  }
});

test('the external id is built from the station id, never its name', async (t) => {
  mockFeed(t);
  const gladys = createFakeGladys();
  const [station] = (await fetchStations()).values();
  const device = buildDevice(gladys, station);
  assert.equal(device.external_id, gladys.externalIds('station', 'stn_a').device);
  assert.equal(stationIdOf(gladys, device.external_id), 'stn_a');
  assert.equal(stationIdOf(gladys, 'ext:other:station:x'), undefined);
});

test('a poll publishes the bikes and docks of its station', async (t) => {
  mockFeed(t);
  const gladys = createFakeGladys();
  const poll = createPoller();
  const device = { external_id: gladys.externalIds('station', 'stn_a').device };
  assert.equal(await poll(gladys, device, config), true);
  const states = Object.fromEntries(
    gladys.fake.states.map((s) => [s.device_feature_external_id, s.state]),
  );
  assert.equal(states[gladys.externalIds('station', 'stn_a').feature('bikes')], 5);
  assert.equal(states[gladys.externalIds('station', 'stn_a').feature('docks')], 3);
});

test('the poller reads at the refresh interval of the config', async (t) => {
  mockFeed(t);
  t.mock.timers.enable({ apis: ['Date'] });
  const gladys = createFakeGladys();
  const poll = createPoller();
  const device = { external_id: gladys.externalIds('station', 'stn_a').device };
  const slow = normalizeConfig({ poll_frequency: 300 });
  assert.equal(await poll(gladys, device, slow), true);
  t.mock.timers.tick(60_000);
  assert.equal(await poll(gladys, device, slow), false, 'not due yet');
  t.mock.timers.tick(250_000);
  assert.equal(await poll(gladys, device, slow), true, 'due');
});

test('the poller ignores a foreign device and retries a failed read', async (t) => {
  const feed = mockFeed(t);
  const gladys = createFakeGladys();
  const poll = createPoller();
  assert.equal(await poll(gladys, { external_id: 'ext:other:x' }, config), false);
  const device = { external_id: gladys.externalIds('station', 'stn_a').device };
  feed.failing = true;
  await assert.rejects(poll(gladys, device, config), /HTTP 503/);
  feed.failing = false;
  assert.equal(await poll(gladys, device, config), true, 'retried at once');
});

test('a station missing from the feed fails the poll with a clear error', async (t) => {
  mockFeed(t);
  const gladys = createFakeGladys();
  const device = { external_id: gladys.externalIds('station', 'gone').device };
  await assert.rejects(createPoller()(gladys, device, config), /no longer in the Tanlib feed/);
});
