// Toutes les valeurs Brevo restent dans les variables du Worker.
// Le modèle de double confirmation doit contenir le lien {{ params.DOIurl }}.
const endpoint = 'https://api.brevo.com/v3/contacts/doubleOptinConfirmation';
const json = (body, status = 200) =>
  Response.json(body, { status, headers: { 'cache-control': 'no-store' } });
const unavailable = () => json({ error: 'Inscription indisponible.' }, 503);

function settings(env) {
  const list = Number(env.BREVO_LIST_ID);
  const template = Number(env.BREVO_TEMPLATE_ID);
  if (!env.BREVO_API_KEY?.trim() || !env.CHAT_LIMIT?.limit ||
      ![list, template].every(n => Number.isSafeInteger(n) && n > 0)) return null;
  try {
    const policy = new URL(env.CERCLE_PRIVACY_URL);
    if (policy.protocol !== 'https:' || policy.username || policy.password) return null;
    return { list, template, privacy: policy.href };
  } catch {
    return null;
  }
}

function validEmail(value) {
  if (value.length > 254 || value.includes('..')) return false;
  const [user, domain, extra] = value.split('@');
  return extra === undefined && user.length <= 64 && !!domain && domain.includes('.') &&
    /^[a-z0-9.!#$%&'*+/=?^_{|}~-]+$/i.test(user) && !user.startsWith('.') && !user.endsWith('.') &&
    domain.split('.').every(part => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(part));
}

export async function cercle(request, env) {
  const config = settings(env);
  if (request.method === 'GET') {
    return json(config ? { enabled: true, privacy: config.privacy } : { enabled: false });
  }
  if (request.method !== 'POST') return json({ error: 'Méthode non autorisée.' }, 405);
  const { origin } = new URL(request.url);
  if (request.headers.get('origin') !== origin) return json({ error: 'Origine refusée.' }, 403);
  if (!config) return unavailable();
  if (!/^application\/json(?:\s*;|$)/i.test(request.headers.get('content-type'))) {
    return json({ error: 'Format refusé.' }, 415);
  }
  if (Number(request.headers.get('content-length')) > 1024) return json({ error: 'Message trop long.' }, 413);
  try {
    const key = 'cercle:' + (request.headers.get('cf-connecting-ip') || 'inconnu');
    if (!(await env.CHAT_LIMIT.limit({ key })).success) return json({ error: 'Réessaie dans une minute.' }, 429);
    let body;
    try {
      const raw = await request.text();
      if (raw.length > 1024) return json({ error: 'Message trop long.' }, 413);
      body = JSON.parse(raw);
    } catch {
      return json({ error: 'Message illisible.' }, 400);
    }
    const email = typeof body?.email === 'string' ? body.email.trim() : '';
    if (body?.consent !== true || !validEmail(email)) return json({ error: 'Vérifie ton adresse et ton accord.' }, 400);

    // Les réponses de Brevo et l'adresse ne sont jamais renvoyées au navigateur ni journalisées.
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'api-key': env.BREVO_API_KEY },
      signal: AbortSignal.timeout(8000),
      redirect: 'error',
      body: JSON.stringify({
        email,
        includeListIds: [config.list],
        templateId: config.template,
        redirectionUrl: origin + '/?cercle=retour#cercle',
        contactPixelTrackingConsent: false,
      }),
    });
    if (response.status !== 201) return unavailable();
    return json({ pending: true }, 202);
  } catch {
    return unavailable();
  }
}
