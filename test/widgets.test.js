import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateWidgetContent } from '@gladysassistant/integration-sdk';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { STATION_STATUS_WIDGET, WIDGETS, refreshWidgets } from '../src/widgets.js';
import { buildDiscoveredDevices } from '../src/devices/index.js';
import { normalizeConfig } from '../src/config.js';
import { mockFeed } from './helpers/feed.js';

const gladys = createFakeGladys();
const config = normalizeConfig();
const widget = WIDGETS[STATION_STATUS_WIDGET];
const getContent = (settings = {}) =>
  widget.get(gladys, { settings, language: 'en', units: 'metric', config });
const stationDevice = () => gladys.externalIds('station', 'stn_a').device;

test('the content is rendered exactly as sent', async (t) => {
  mockFeed(t);
  assert.deepEqual(validateWidgetContent(await getContent()), []);
  assert.deepEqual(validateWidgetContent(await getContent({ station: stationDevice() })), []);
});

test('the network totals count the open stations only', async (t) => {
  mockFeed(t);
  const { components } = await getContent();
  const status = components.find((c) => c.type === 'status');
  assert.equal(status.items[0].value, 5);
  assert.equal(status.items[1].value, '2/2');
});

test('the live tiles reference features the integration publishes', async (t) => {
  mockFeed(t);
  const featureIds = new Set(
    (await buildDiscoveredDevices(gladys)).flatMap((d) => d.features.map((f) => f.external_id)),
  );
  const tiles = (await getContent({ station: stationDevice() })).components.filter(
    (c) => c.device_feature,
  );
  assert.equal(tiles.length, 2);
  for (const tile of tiles) {
    assert.ok(featureIds.has(tile.device_feature), `unknown feature ${tile.device_feature}`);
  }
});

test('an unreachable feed shows a danger status instead of failing', async (t) => {
  const feed = mockFeed(t);
  feed.failing = true;
  const content = await getContent();
  assert.deepEqual(validateWidgetContent(content), []);
  assert.equal(content.components[0].items[0].color, 'danger');
});

test('the refresh button is handled and answers a short toast', async (t) => {
  mockFeed(t);
  const { components } = await getContent();
  const { action } = components.find((c) => c.type === 'button');
  const message = await widget.action(gladys, { actionKey: action.key, params: {}, config });
  assert.ok(message.en && message.en.length <= 200);
});

test('an unknown widget action fails, so the user sees the error', async () => {
  await assert.rejects(widget.action(gladys, { actionKey: 'nope', params: {} }), /Unknown widget/);
});

test('refreshWidgets nudges every widget', () => {
  const fresh = createFakeGladys();
  refreshWidgets(fresh);
  assert.deepEqual(fresh.fake.widgetRefreshes, Object.keys(WIDGETS));
});
