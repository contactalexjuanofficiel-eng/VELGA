// Catalogue de référence du paiement : le serveur ne fait confiance qu'à ces prix (en centimes).
// Prix provisoires. Doit rester identique à la liste `P` de public/index.html (vérifié par `npm test`).
export const COLORS = { noir: 'Noir', rouge: 'Rouge', bordeaux: 'Bordeaux', rose: 'Rose poudré' };

const letters = ['XS', 'S', 'M', 'L', 'XL'];
const bra = ['S', 'M', 'L', 'XL'];

export const PRODUCTS = {
  culotte: { name: 'Culotte simple', cents: 1200, sizes: letters },
  lot3: { name: 'Lot de 3 culottes', cents: 2900, sizes: letters },
  tanga: { name: 'Tanga en dentelle', cents: 1500, sizes: letters },
  ensemble: { name: 'Ensemble en dentelle', cents: 3900, sizes: bra },
  nuisette: { name: 'Nuisette', cents: 3900, sizes: bra },
  body: { name: 'Body en dentelle', cents: 4500, sizes: bra },
  jarretelles: { name: 'Ensemble porte-jarretelles', cents: 4900, sizes: bra },
  collant: { name: 'Collant voile', cents: 900, sizes: bra },
  resille: { name: 'Collant résille', cents: 1000, sizes: bra },
  bas: { name: 'Bas autofixants', cents: 1200, sizes: bra },
};
