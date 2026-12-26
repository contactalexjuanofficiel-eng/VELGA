import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import worker from '../worker/index.js';
import { PRODUCTS } from '../worker/catalog.js';

const env = { STRIPE_TEST_ENABLED:'true', PAY_LIMIT:{limit:async()=>({success:true})}, STRIPE_SECRET_KEY: 'sk_test_x', SHIPPING_CENTS: '690' };
const item = { id: 'culotte', color: 'noir', size: 'M', quantity: 2 };
const call = (items, e = env, origin = 'https://shop.test') =>
  worker.fetch(new Request('https://shop.test/api/checkout', { method: 'POST', headers: { origin }, body: JSON.stringify({ items }) }), e);

test('le catalogue serveur correspond à la page', () => {
  const html = readFileSync(new URL('../public/app.js', import.meta.url), 'utf8');
  const shown = [...html.matchAll(/\{id:'(\w+)',(?:bow:\[\d+,\d+\],)?g:'\w+',n:'([^']*)',p:(\d+),.*?s:(letters|bra),/g)];
  assert.equal(shown.length, Object.keys(PRODUCTS).length);
  for (const [, id, name, euros, sizes] of shown) {
    const expected = sizes === 'bra' ? ['S', 'M', 'L', 'XL'] : ['XS', 'S', 'M', 'L', 'XL'];
    assert.deepEqual(PRODUCTS[id], { name, cents: euros * 100, sizes: expected });
  }
});

test('le prix vient du serveur, pas du navigateur', async (t) => {
  let sent;
  t.mock.method(globalThis, 'fetch', async (_url, init) => { sent = init.body; return Response.json({ id:'cs_test_abc',livemode:false,url:'https://checkout.stripe.com/c/pay/cs_test_abc' }); });
  const res = await call([{ ...item, price: 1, cents: 1 }]);
  assert.deepEqual(await res.json(), { url: 'https://checkout.stripe.com/c/pay/cs_test_abc' });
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

test('activation volontaire du mode test uniquement, sans divulguer la clé',async t=>{
  const config=async e=>(await worker.fetch(new Request('https://shop.test/api/checkout'),e)).json();
  assert.deepEqual(await config(env),{enabled:true,shipping:690});
  for(const settings of [{STRIPE_TEST_ENABLED:'false'},{STRIPE_SECRET_KEY:'sk_live_x'},{SHIPPING_CENTS:' '},{SHIPPING_CENTS:'-1'}])
    assert.deepEqual(await config({...env,...settings}),{enabled:false});
  t.mock.method(globalThis,'fetch',async()=>Response.json({id:'cs_test_x',livemode:false,url:'https://other.test/'}));
  assert.equal((await call([item])).status,502);
});

test('retour Stripe lié au navigateur et vérifié auprès de Stripe',async t=>{
  const sessionId='cs_test_456';
  const verify=async id=>worker.fetch(new Request('https://shop.test/api/checkout',{
    method:'POST',headers:{origin:'https://shop.test',cookie:'__Host-velga-stripe='+sessionId},
    body:JSON.stringify({action:'verify',sessionId:id})}),env);
  let state={id:sessionId,metadata:{source:'velga-test'},currency:'eur',livemode:false,status:'complete',payment_status:'unpaid'};
  t.mock.method(globalThis,'fetch',async(url,init)=>{
    if(init.method==='POST'){
      assert.match(init.body.get('success_url'),/session_id=\{CHECKOUT_SESSION_ID\}/);
      assert.match(init.body.get('cancel_url'),/retour=annule/);
      return Response.json({...state,url:'https://checkout.stripe.com/c/pay/'+sessionId});
    }
    assert.equal(url,'https://api.stripe.com/v1/checkout/sessions/'+sessionId);
    return Response.json(state);
  });
  assert.match((await call([item])).headers.get('set-cookie'),/cs_test_456.*HttpOnly/);
  assert.equal((await verify('cs_test_789')).status,400);
  assert.deepEqual(await (await verify(sessionId)).json(),{confirmed:false});
  state.payment_status='paid';
  assert.deepEqual(await (await verify(sessionId)).json(),{confirmed:true});
  state.livemode=true;
  assert.equal((await verify(sessionId)).status,502);
});
