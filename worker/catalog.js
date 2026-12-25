// Catalogue de référence du paiement : le serveur ne fait confiance qu'à ces prix (en centimes).
// Doit rester identique à la liste `P` de public/index.html (vérifié par `npm test`).
export const MOTIFS = { eclipse: 'Éclipse', onde: 'Onde', braise: 'Braise' };

export const PRODUCTS = {
  taie: { name: "Taie d'oreiller", cents: 3400, sizes: ['50 × 75 cm', '65 × 65 cm'] },
  pyjama: { name: 'Pyjama short', cents: 7900, sizes: ['XS', 'S', 'M', 'L', 'XL'] },
  bonnet: { name: 'Bonnet de nuit', cents: 2400, sizes: ['Taille unique'] },
  chouchou: { name: 'Trio de chouchous', cents: 1600, sizes: ['Taille unique'] },
  bandeau: { name: 'Bandeau noué', cents: 1800, sizes: ['Taille unique'] },
  masque: { name: 'Masque de sommeil', cents: 2200, sizes: ['Taille unique'] },
};
