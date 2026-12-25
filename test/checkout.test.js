import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import worker from '../worker/index.js';
import { PRODUCTS } from '../worker/catalog.js';

const env = { STRIPE_SECRET_KEY: 'sk_test_x', SHIPPING_CENTS: '690' };
const item = { id: 'culotte', color: 'noir', size: 'M', quantity: 2 };
const call = (items, e = env, origin = 'https://shop.test') =>
  worker.fetch(new Request('https://shop.test/api/checkout', { method: 'POST', headers: { origin }, body: JSON.stringify({ items }) }), e);

test('le catalogue serveur correspond à la page', () => {
  const html = readFileSync(new URL('../public/index.html', import.meta.url), 'utf8');
  const shown = [...html.matchAll(/\{id:'(\w+)',(?:bow:\[\d+,\d+\],)?g:'\w+',n:'([^']*)',p:(\d+),.*?s:(letters|bra),/g)];
  assert.equal(shown.length, Object.keys(PRODUCTS).length);
  for (const [, id, name, euros, sizes] of shown) {
    const expected = sizes === 'bra' ? ['S', 'M', 'L', 'XL'] : ['XS', 'S', 'M', 'L', 'XL'];
    assert.deepEqual(PRODUCTS[id], { name, cents: euros * 100, sizes: expected });
  }
});

test('le prix vient du serveur, pas du navigateur', async (t) => {
  let sent;
  t.mock.method(globalThis, 'fetch', async (_url, init) => { sent = init.body; return Response.json({ url: 'https://pay.test' }); });
  const res = await call([{ ...item, price: 1, cents: 1 }]);
  assert.deepEqual(await res.json(), { url: 'https://pay.test' });
  assert.equal(sent.get('line_items[0][price_data][unit_amount]'), '1200');
  assert.equal(sent.get('shipping_options[0][shipping_rate_data][fixed_amount][amount]'), '690');
});

test('refuse les paniers invalides, les clés réelles et les autres sites', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => assert.fail('Stripe ne doit pas être appelé'));
  for (const bad of [[], null, [null], [{ ...item, id: '__proto__' }], [{ ...item, quantity: -1 }], [{ ...item, size: 'XXL' }]])
    assert.equal((await call(bad)).status, 400);
  assert.equal((await call([item], { ...env, STRIPE_SECRET_KEY: 'sk_live_x' })).status, 503);
  assert.equal((await call([item], { STRIPE_SECRET_KEY: 'sk_test_x' })).status, 503);
  assert.equal((await call([item], env, 'https://autre.test')).status, 403);
});
