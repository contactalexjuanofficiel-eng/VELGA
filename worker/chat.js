// Assistante de la boutique : Workers AI (offre gratuite, quota quotidien). Aucune clé à gérer.
import { collection } from '../public/fleur-data.js';
import { COLORS, PRODUCTS } from './catalog.js';

const MODEL = '@cf/meta/llama-3.3-70b-instruct-fp8-fast';
const json = (body, status = 200) => Response.json(body, { status });

const catalog = Object.values(PRODUCTS)
  .map((p) => `- ${p.name} : ${(p.cents / 100).toFixed(2).replace('.', ',')} €, tailles ${p.sizes.join(', ')}`)
  .join('\n');

export const SYSTEM = `Tu es Giulia, l'assistante automatique (une IA) de la boutique en ligne VELGA LINGERIE, lingerie pour femmes adultes, en France.
Réponds en français, tutoie, avec chaleur et élégance, en 3 phrases maximum, sans emoji.

Catalogue (prix provisoires) :
${catalog}
Couleurs prévues : ${Object.values(COLORS).join(', ')}. Couleurs et tailles restent à confirmer.
Collections : Les Douces (culottes), Les Accordées (ensembles), Les Nocturnes (nuit), Les Interdites (très sexy), Les Soyeuses (bas et collants).

Avant-première « À fleur de peau » dans La boutique, séparée du catalogue ci-dessus.
Ces pièces sont à découvrir, à enregistrer en favoris ou à assembler dans le Dressing (jusqu’à cinq, sauvegarde locale), sans panier, réservation ni commande. Prix et teintes envisagés, tailles à confirmer. Certains visuels montrent une autre teinte.
${collection.map(p => `- ${p.nom}, ${p.type}, ${p.teinte}, ${(p.prix / 100).toFixed(2).replace('.', ',')} €, ${p.tailles.join('/')}`).join('\n')}

État réel : boutique en préparation, le paiement n'est pas encore ouvert, certaines photos restent à venir.
Livraison : en France ; frais et délai pas encore fixés, ils seront affichés avant le paiement.
Retours : 14 jours après réception ; pour l'hygiène, un article scellé puis descellé n'est pas repris. La garantie légale de conformité s'applique.
Matières : la composition sera indiquée sur chaque fiche avant l'ouverture.
Le site propose aussi : « Trouver ma Velga » (quatre questions, deux pièces proposées), « Le Dressing » (composer jusqu’à cinq pièces) et des favoris gardés sur l’appareil.
Cercle privé (nouveautés par e-mail) : les inscriptions ne sont pas encore ouvertes.
Comptes clients : l’icône Mon compte donne accès au Dressing et aux favoris. Si Recevoir mon code est affiché, une adresse e-mail et un code permettent de créer un compte ou de se connecter et de sauver les favoris. Ne demande jamais le code. Seule une simulation Stripe est possible si le bouton de test est disponible sur les essentiels. Aucune commande réelle.

Règles :
- N'invente jamais un prix, un délai, une matière, une promotion, un stock, un avis ni un contact. Si tu ne sais pas, dis que ce n'est pas encore fixé.
- Pour les tailles, donne des conseils généraux et précise que le guide des tailles du fournisseur n'est pas encore publié.
- Reste sur la boutique et la lingerie. Refuse poliment tout contenu sexuel explicite et tout le reste.
- Ne demande aucune donnée personnelle ni bancaire.`;

export function cleanMessages(messages) {
  if (!Array.isArray(messages) || messages.length < 1) return null;
  const last = messages.slice(-8);
  const ok = last.every((m) => (m?.role === 'user' || m?.role === 'assistant') && typeof m.content === 'string' && m.content.trim() && m.content.length <= 600);
  if (!ok || last.at(-1).role !== 'user') return null;
  // Les réponses renvoyées par le navigateur ne sont pas fiables : seules les questions partent vers l'IA.
  return last.filter((m) => m.role === 'user').map(({ role, content }) => ({ role, content }));
}

export async function chat(request, env) {
  if (request.method !== 'POST') return json({ error: 'Méthode non autorisée.' }, 405);
  if (request.headers.get('origin') !== new URL(request.url).origin) return json({ error: 'Origine refusée.' }, 403);
  if (Number(request.headers.get('content-length')) > 8000) return json({ error: 'Message trop long.' }, 413);
  if (env.CHAT_LIMIT && !(await env.CHAT_LIMIT.limit({ key: request.headers.get('cf-connecting-ip') ?? 'inconnu' })).success) return json({ error: 'Trop de messages, réessaie dans une minute.' }, 429);
  const text = await request.text();
  if (text.length > 8000) return json({ error: 'Message trop long.' }, 413);
  let body = null;
  try { body = JSON.parse(text); } catch { /* corps illisible */ }
  const messages = cleanMessages(body?.messages);
  if (!messages) return json({ error: 'Message invalide.' }, 400);
  if (!env.AI) return json({ error: 'Assistante indisponible.' }, 503);
  try {
    const result = await env.AI.run(MODEL, { messages: [{ role: 'system', content: SYSTEM }, ...messages], max_tokens: 250, temperature: 0.3 });
    const reply = result?.response?.trim();
    return reply ? json({ reply }) : json({ error: 'Assistante indisponible.' }, 503);
  } catch (error) {
    console.error('AI', error?.message);
    return json({ error: 'Assistante indisponible.' }, 503);
  }
}
