// Fonctions serveur de la boutique. Le paiement Stripe reste en mode test uniquement.
import { COLORS, PRODUCTS } from './catalog.js';
import { chat } from './chat.js';
import { cercle } from './cercle.js';

import { account, json, cookie, getCookie } from './compte.js';
const CLOSED = "Le paiement n'est pas encore ouvert. Rien n'a été débité et aucune commande n'a été passée.";

export function buildParams(items, origin, shippingCents) {
  if (!Array.isArray(items) || items.length < 1 || items.length > 30) return null;
  const params = new URLSearchParams({
    mode: 'payment',
    locale: 'fr',
    success_url: `${origin}/boutique?retour=stripe&session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/boutique?retour=annule`,
    'shipping_address_collection[allowed_countries][0]': 'FR',
    'shipping_options[0][shipping_rate_data][type]': 'fixed_amount',
    'shipping_options[0][shipping_rate_data][display_name]': 'Livraison en France',
    'shipping_options[0][shipping_rate_data][fixed_amount][amount]': String(shippingCents),
    'shipping_options[0][shipping_rate_data][fixed_amount][currency]': 'eur',
  });
  for (const [i, item] of items.entries()) {
    const { id, color, size, quantity } = item ?? {};
    if (typeof id!=='string'||typeof color!=='string'||!Object.hasOwn(PRODUCTS, id) || !Object.hasOwn(COLORS, color)) return null;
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

const sessionId = id=>typeof id==='string' && /^cs_test_[a-zA-Z0-9_]{1,200}$/.test(id);
const stripeURL='https://api.stripe.com/v1/checkout/sessions';
const stripeError=()=>json({error:'Stripe Test est indisponible. Ton panier est conservé.'},502);
async function checkout(request, env) {
  const url = new URL(request.url);
  const shipping = Number(env.SHIPPING_CENTS);
  const ready = env.STRIPE_TEST_ENABLED==='true' && /^sk_test_[a-zA-Z0-9_]+$/.test(env.STRIPE_SECRET_KEY||'')
    && /^\d{1,6}$/.test(env.SHIPPING_CENTS||'') && !!env.PAY_LIMIT?.limit;
  if (request.method==='GET')return json(ready?{enabled:true,shipping}:{enabled:false});
  if (request.method!=='POST')return json({error:'Méthode refusée.'},405);
  if (request.headers.get('origin')!==url.origin)return json({error:'Origine refusée.'},403);
  if (!ready)return json({error:CLOSED},503);
  if (Number(request.headers.get('content-length'))>16384)return json({error:'Panier trop grand.'},413);
  const body = await request.json().catch(()=>null);
  const headers={authorization:'Bearer '+env.STRIPE_SECRET_KEY};
  try {
    if(!(await env.PAY_LIMIT.limit({key:request.headers.get('cf-connecting-ip')||'unknown'})).success)
      return json({error:'Patiente un instant puis réessaie.'},429);
    if(body?.action==='verify'){
      const id=getCookie(request,'stripe');
      if(!sessionId(id)||body.sessionId!==id)return json({error:'Session de test introuvable.'},400);
      const res=await fetch(stripeURL+'/'+id,{headers,redirect:'error',signal:AbortSignal.timeout(10000)});
      const s=await res.json();
      if(!res.ok||s.id!==id||s.livemode!==false||s.currency!=='eur'||s.metadata?.source!=='velga-test')return stripeError();
      const confirmed=s.status==='complete'&&s.payment_status==='paid';
      return json({confirmed},200,confirmed?cookie('stripe','',0):undefined);
    }
    const params=buildParams(body?.items,url.origin,shipping);
    if(!params)return json({error:'Panier invalide. Vérifie tes articles.'},400);
    params.set('metadata[source]','velga-test');
    params.set('payment_method_types[0]','card');
    params.set('custom_text[submit][message]','Simulation VELGA. Utilise uniquement des données fictives. Aucun envoi.');
    const res=await fetch(stripeURL,{method:'POST',headers,body:params,redirect:'error',signal:AbortSignal.timeout(12000)});
    const session=await res.json();
    if(!res.ok||!sessionId(session?.id)||session.livemode!==false||
       new URL(session.url).origin!=='https://checkout.stripe.com')return stripeError();
    return json({url:session.url},200,cookie('stripe',session.id,86400));
  }catch{return stripeError()}
}

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    if (pathname === '/api/compte') return account(request,env);
    if (pathname === '/api/checkout') return checkout(request, env);
    if (pathname === '/api/chat') return chat(request, env);
    if (pathname === '/api/cercle') return cercle(request, env);
    return env.ASSETS.fetch(request);
  },
};
