import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { collection } from '../public/fleur-data.js';
import { buildParams } from '../worker/index.js';

test('À fleur de peau conserve les 20 modèles et leurs vignettes locales', () => {
  assert.equal(collection.length,20);
  assert.equal(new Set(collection.map(p=>p.id)).size,20);
  for(const p of collection){
    assert.ok(p.tailles.length && Number.isInteger(p.prix) && p.prix>0);
    if(p.photo) assert.ok(existsSync(new URL('../public/img/fleur/'+p.id+'.png',import.meta.url)),p.nom);
    if(p.detail) assert.ok(existsSync(new URL('../public/img/fleur/'+p.id+'-detail.png',import.meta.url)),p.nom);
  }
});

test('aucune pièce de l’avant-première ne peut être commandée', () => {
  for(const p of collection){
    const row={id:p.id,color:'noir',size:'M',quantity:1};
    assert.equal(buildParams([row],'https://shop.test',690),null,p.nom);
  }
});
