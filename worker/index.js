// Fonctions serveur de la boutique. Le paiement Stripe reste en mode test uniquement.
import { COLORS, PRODUCTS } from './catalog.js';
import { chat } from './chat.js';
import { cercle } from './cercle.js';

const json = (body, status = 200) => Response.json(body, { status });
const CLOSED = "Le paiement n'est pas encore ouvert. Rien n'a été débité et aucune commande n'a été passée.";

export function buildParams(items, origin, shippingCents) {
  if (!Array.isArray(items) || items.length < 1 || items.length > 30) return null;
  const params = new URLSearchParams({
    mode: 'payment',
    locale: 'fr',
    success_url: `${origin}/merci.html`,
    cancel_url: `${origin}/annule.html`,
    'shipping_address_collection[allowed_countries][0]': 'FR',
    'shipping_options[0][shipping_rate_data][type]': 'fixed_amount',
    'shipping_options[0][shipping_rate_data][display_name]': 'Livraison en France',
    'shipping_options[0][shipping_rate_data][fixed_amount][amount]': String(shippingCents),
    'shipping_options[0][shipping_rate_data][fixed_amount][currency]': 'eur',
  });
  for (const [i, item] of items.entries()) {
    const { id, color, size, quantity } = item ?? {};
    if (!Object.hasOwn(PRODUCTS, id) || !Object.hasOwn(COLORS, color)) return null;
    const product = PRODUCTS[id];
    if (!product.sizes.includes(size)) return null;
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 10) return null;
    const line = `line_items[${i}]`;
    params.set(`${line}[quantity]`, String(quantity));
    params.set(`${line}[price_data][currency]`, 'eur');
    params.set(`${line}[price_data][unit_amount]`, String(product.cents));
    params.set(`${line}[price_data][product_data][name]`, `${product.name}, ${COLORS[color]}, ${size}`);
    params.set(`${line}[price_data][product_data][metadata][sku]`, `${id}|${color}|${size}`);
  }
  return params;
}

async function checkout(request, env) {
  const url = new URL(request.url);
  if (request.method !== 'POST') return json({ error: 'Méthode non autorisée.' }, 405);
  if (request.headers.get('origin') !== url.origin) return json({ error: 'Origine refusée.' }, 403);

  // Une clé réelle (sk_live_) est refusée volontairement tant que la boutique n'est pas ouverte.
  const shipping = Number(env.SHIPPING_CENTS);
  const ready = env.STRIPE_SECRET_KEY?.startsWith('sk_test_') && env.SHIPPING_CENTS && Number.isInteger(shipping) && shipping >= 0;
  if (!ready) return json({ error: CLOSED }, 503);

  const body = await request.json().catch(() => null);
  const params = buildParams(body?.items, url.origin, shipping);
  if (!params) return json({ error: 'Panier invalide. Vide-le puis réessaie.' }, 400);

  const res = await fetch('https://api.stripe.com/v1/checkout/sessions', {
    method: 'POST',
    headers: { authorization: `Bearer ${env.STRIPE_SECRET_KEY}` },
    body: params,
  });
  const session = await res.json().catch(() => null);
  if (!res.ok || !session?.url) {
    console.error('Stripe', res.status, session?.error?.message);
    return json({ error: 'Le paiement est indisponible pour le moment.' }, 502);
  }
  return json({ url: session.url });
}

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    if (pathname === '/api/checkout') return checkout(request, env);
    if (pathname === '/api/chat') return chat(request, env);
    if (pathname === '/api/cercle') return cercle(request, env);
    return env.ASSETS.fetch(request);
  },
};
