import { test } from 'node:test';
import assert from 'node:assert/strict';
import worker from '../worker/index.js';

const origin = 'https://velga.test';
const url = origin + '/api/cercle';
const payload = { email: 'essai+test@example.test', consent: true };
const conf = {
  BREVO_API_KEY: 'test',
  BREVO_LIST_ID: '3',
  BREVO_TEMPLATE_ID: '8',
  CERCLE_PRIVACY_URL: origin + '/confidentialite',
  CHAT_LIMIT: { limit: async () => ({ success: true }) },
};
const get = env => worker.fetch(new Request(url), env);
const post = (body, env = conf, headers = {}) => worker.fetch(new Request(url, {
  method: 'POST',
  headers: { origin, 'content-type': 'application/json', ...headers },
  body: JSON.stringify(body),
}), env);

test('cercle fermé sans configuration complète, aucune adresse transmise', async t => {
  const request = t.mock.method(globalThis, 'fetch', async () => new Response(null, { status: 201 }));
  for (const env of [{}, ...Object.keys(conf).map(key => ({ ...conf, [key]: undefined })),
    { ...conf, BREVO_LIST_ID: '0' }, { ...conf, CERCLE_PRIVACY_URL: 'javascript:alert(1)' }]) {
    assert.deepEqual(await (await get(env)).json(), { enabled: false });
    assert.equal((await post(payload, env)).status, 503);
  }
  assert.equal(request.mock.callCount(), 0);
});

test('cercle ouvert, l’API publique expose uniquement l’état et le lien de confidentialité', async () => {
  const response = await get(conf);
  assert.deepEqual(await response.json(), { enabled: true, privacy: conf.CERCLE_PRIVACY_URL });
  assert.equal(response.headers.get('cache-control'), 'no-store');
});

test('cercle, contrôle de la requête, du consentement explicite et du quota', async t => {
  const request = t.mock.method(globalThis, 'fetch', async () => new Response(null, { status: 201 }));
  for (const body of [null, {}, { ...payload, consent: false }, { ...payload, consent: 'true' },
    { email: payload.email }, ...['a..b@test.fr', 'a@', 'a@a..fr', 'a@a.fr\nb@b.fr', '@site.fr', {}, null].map(email => ({ ...payload, email }))]) {
    assert.equal((await post(body)).status, 400);
  }
  assert.equal((await post(payload, conf, { origin: 'https://ailleurs.test' })).status, 403);
  assert.equal((await post(payload, conf, { 'content-type': 'text/plain' })).status, 415);
  assert.equal((await post({ ...payload, extra: 'x'.repeat(1024) })).status, 413);
  let name;
  const CHAT_LIMIT = { limit: async ({ key }) => { name = key; return { success: false }; } };
  assert.equal((await post(payload, { ...conf, CHAT_LIMIT }, { 'cf-connecting-ip': '192.0.2.1' })).status, 429);
  assert.equal(name, 'cercle:192.0.2.1');
  assert.equal(request.mock.callCount(), 0);
});

test('cercle, confirmation Brevo requise et choix de liste côté serveur', async t => {
  const request = t.mock.method(globalThis, 'fetch', async () => Response.json({}, { status: 201 }));
  const result = await post({ ...payload, includeListIds: [9], templateId: 99, extra: true });
  assert.equal(result.status, 202);
  assert.deepEqual(await result.json(), { pending: true });
  assert.equal(request.mock.callCount(), 1);
  const [route, opts] = request.mock.calls[0].arguments;
  assert.equal(route, 'https://api.brevo.com/v3/contacts/doubleOptinConfirmation');
  assert.equal(opts.headers['api-key'], conf.BREVO_API_KEY);
  assert.equal(opts.method, 'POST');
  assert.deepEqual(JSON.parse(opts.body), {
    email: payload.email, includeListIds: [3], templateId: 8,
    redirectionUrl: origin + '/?cercle=retour#cercle', contactPixelTrackingConsent: false,
  });
});

test('cercle, une erreur du prestataire ne confirme jamais l’envoi', async t => {
  const mock = t.mock.method(globalThis, 'fetch', async () => Response.json(payload, { status: 400 }));
  const res = await post(payload);
  assert.equal(res.status, 503);
  assert.equal((await res.text()).includes(payload.email), false);
  mock.mock.mockImplementation(async () => { throw new Error('délai'); });
  assert.equal((await post(payload)).status, 503);
});
