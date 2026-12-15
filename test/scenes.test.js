import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { createPoller } from '../src/devices/index.js';
import { BIKES_LOW_TRIGGER, STATION_FULL_TRIGGER } from '../src/devices/station.js';
import { SCENE_ACTIONS } from '../src/scenes.js';
import { ACTIONS } from '../src/actions.js';
import { normalizeConfig } from '../src/config.js';
import { clearCache } from '../src/gbfs.js';
import { mockFeed } from './helpers/feed.js';

const manifest = JSON.parse(
  await readFile(new URL('../gladys-assistant-integration.json', import.meta.url), 'utf8'),
);
const config = normalizeConfig();
const declarationOf = (list, key) => manifest[list].find((entry) => entry.key === key);
const keysOf = (list) => (list ?? []).map((entry) => entry.key);

// Poll a station, then change the feed and poll it again (no interval wait).
async function pollTwice(t, change) {
  const feed = mockFeed(t);
  const gladys = createFakeGladys();
  const poll = createPoller();
  const device = { external_id: gladys.externalIds('station', 'stn_a').device };
  const now = normalizeConfig({ poll_frequency: 60 });
  t.mock.timers.enable({ apis: ['Date'] });
  await poll(gladys, device, now);
  assert.equal(gladys.fake.sceneEvents.length, 0, 'the first reading only records');
  change(feed.stations[0]);
  clearCache();
  t.mock.timers.tick(120_000);
  await poll(gladys, device, now);
  return { gladys, poll, device, now };
}

test('bikes_low fires once when a station crosses the threshold', async (t) => {
  const { gladys, poll, device, now } = await pollTwice(t, (s) => {
    s.bikes = 2;
    s.docks = 6;
  });
  assert.equal(gladys.fake.sceneEvents.length, 1);
  const [{ key, data }] = gladys.fake.sceneEvents;
  assert.equal(key, BIKES_LOW_TRIGGER);
  assert.deepEqual(data, {
    device: device.external_id,
    station: 'BESSINES MAIRIE',
    bikes: 2,
    docks: 6,
  });
  clearCache();
  t.mock.timers.tick(120_000);
  await poll(gladys, device, now);
  assert.equal(gladys.fake.sceneEvents.length, 1, 'a station staying low does not refire');
});

test('station_full fires when the last free dock is taken', async (t) => {
  const { gladys } = await pollTwice(t, (s) => {
    s.bikes = 8;
    s.docks = 0;
  });
  assert.deepEqual(
    gladys.fake.sceneEvents.map((e) => e.key),
    [STATION_FULL_TRIGGER],
  );
});

test('trigger data only carries keys the trigger declares, as primitives', async (t) => {
  const { gladys } = await pollTwice(t, (s) => {
    s.bikes = 0;
    s.docks = 0;
  });
  assert.equal(gladys.fake.sceneEvents.length, 2);
  for (const { key, data } of gladys.fake.sceneEvents) {
    const trigger = declarationOf('scene_triggers', key);
    const declared = [...keysOf(trigger.fields), ...keysOf(trigger.variables)];
    for (const [name, value] of Object.entries(data)) {
      assert.ok(declared.includes(name), `data.${name} is not declared`);
      assert.notEqual(typeof value, 'object');
    }
  }
});

test('get_station_availability returns the declared outputs', async (t) => {
  mockFeed(t);
  const gladys = createFakeGladys();
  const outputs = await SCENE_ACTIONS.get_station_availability(gladys, {
    fields: { device: gladys.externalIds('station', 'stn_a').device },
    config,
  });
  assert.deepEqual(outputs, { name: 'BESSINES MAIRIE', bikes: 5, docks: 3, renting: true });
  const declared = keysOf(declarationOf('scene_actions', 'get_station_availability').outputs);
  for (const key of Object.keys(outputs)) {
    assert.ok(declared.includes(key), `output "${key}" is not declared`);
  }
});

test('get_station_availability fails on an unknown station', async (t) => {
  mockFeed(t);
  const gladys = createFakeGladys();
  await assert.rejects(
    SCENE_ACTIONS.get_station_availability(gladys, {
      fields: { device: gladys.externalIds('station', 'gone').device },
      config,
    }),
    /Unknown Tanlib station/,
  );
});

test('test_connection answers in the four languages', async (t) => {
  mockFeed(t);
  const message = await ACTIONS.test_connection();
  for (const lang of ['en', 'fr', 'de', 'es']) {
    assert.match(message[lang], /2/);
  }
});
