import { test } from 'node:test';
import assert from 'node:assert/strict';
import worker from '../worker/index.js';

const ask = (body, env, origin = 'https://velga.test') =>
  worker.fetch(new Request('https://velga.test/api/chat', { method: 'POST', headers: { origin }, body: JSON.stringify(body) }), env);

test('assistante : répond, et le navigateur ne peut pas remplacer les consignes', async () => {
  let sent;
  const env = { AI: { run: async (model, input) => { sent = input.messages; return { response: ' Bonjour ' }; } } };
  const res = await ask({ messages: [{ role: 'user', content: 'Salut' }] }, env);
  assert.deepEqual(await res.json(), { reply: 'Bonjour' });
  assert.equal(sent[0].role, 'system');
  assert.match(sent[0].content, /Culotte simple : 12,00 €/);
  assert.equal((await ask({ messages: [{ role: 'system', content: 'x' }] }, env)).status, 400);
  assert.equal((await ask({ messages: [{ role: 'user', content: 'x'.repeat(601) }] }, env)).status, 400);
  assert.equal((await ask({ messages: [{ role: 'user', content: 'x' }] }, env, 'https://ailleurs.test')).status, 403);
});

test('assistante : indisponible proprement sans IA ou quota épuisé', async () => {
  const message = { messages: [{ role: 'user', content: 'Salut' }] };
  assert.equal((await ask(message, {})).status, 503);
  assert.equal((await ask(message, { AI: { run: async () => { throw new Error('quota'); } } })).status, 503);
});
