import { views, preview } from './galerie.js';
import { collection } from './fleur-data.js';

const root = document.querySelector('#fleur');
const dialog = document.querySelector('#fiche-fleur');
const category = document.body.dataset.cat;
const families = {culottes:'Les Douces', ensembles:'Les Accordées', nuit:'Les Nocturnes', sexy:'Les Interdites'};
const pieces = collection.filter(p => !category || category === p.famille);
const key = 'velga-fleur-favoris-1';
const saved = new Set();
function readLikes(){
  try {
    const ids = JSON.parse(localStorage.getItem(key));
    saved.clear();
    if (Array.isArray(ids)) for (const p of collection) if (ids.includes(p.id)) saved.add(p.id);
  } catch {}
}
readLikes();
const heart = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M12 21 3.3 12.4C-2 6.7 5.3-.8 12 5.8 18.7-.8 26 6.7 20.7 12.4Z"/></svg>';
const price = p => (p.prix/100).toLocaleString('fr-FR',{style:'currency',currency:'EUR'});
const starLabel = p => saved.has(p.id) ? 'Retirer des favoris' : 'Ajouter aux favoris';
const sizes = ['XS','S','M','L','XL','XXL','Unique'].filter(t=>pieces.some(p=>p.tailles.includes(t)));
let likedOnly = new URLSearchParams(location.search).get('favoris')==='1';
let visible = [];
let current;
root.innerHTML = `
  <div class="f-intro">
    <span class="kicker">Collection 01 &nbsp;·&nbsp; Avant-première</span>
    <h1 id="titre-fleur">${category ? families[category] : 'À fleur <i>de peau</i>'}</h1>
    <p>${category?'À fleur de peau · ':''}Prix indicatifs · Ventes à venir</p>
  </div>
  <div class="f-content">
    <div class="f-tools">
      <select aria-label="Filtrer par taille"><option value="">Toutes tailles</option>${sizes.map(s=>`<option value="${s}">${s==='Unique'?'Taille unique':s}</option>`).join('')}</select>
      <span role="status"></span>
      <button class="f-filter" aria-pressed="false">${heart} Favoris <span></span></button>
    </div>
    <p class="sr" role="status" id="f-notice"></p>
    <div class="f-grid"></div>
    <div class="f-empty" hidden><p></p><button>Tout afficher</button></div>
    <a class="f-all" href="dressing.html">Ouvrir mon Dressing →</a>
    <p class="f-fine">Les couleurs, tailles et compositions restent à confirmer. Les favoris de l’avant-première sont conservés sur cet appareil.</p>
    ${category?'<a class="f-all" href="boutique.html">Toute l’avant-première →</a>':''}
  </div>`;
const grid = root.querySelector('.f-grid');
const sizeFilter = root.querySelector('select');
const favFilter = root.querySelector('.f-filter');
const empty = root.querySelector('.f-empty');
const intro = document.querySelector('.head');
// Les liens personnalisés de la conseillère ouvrent toujours sa sélection en premier.
if (intro.classList.contains('selection')) document.querySelector('.band').after(root);
else {
  const h = document.createElement('h2');
  h.textContent = category ? 'Les essentiels' : 'Les essentiels VELGA';
  intro.querySelector('h1').replaceWith(h);
  intro.querySelector('p').textContent = 'Retrouve aussi les pièces du Dressing.';
}
function refresh(){
  visible = pieces.filter(p=>(!likedOnly || saved.has(p.id)) && (!sizeFilter.value || p.tailles.includes(sizeFilter.value)));
  favFilter.setAttribute('aria-pressed',likedOnly);
  favFilter.querySelector('span').textContent='('+pieces.filter(p=>saved.has(p.id)).length+')';
  root.querySelector('.f-tools span').textContent=visible.length + (visible.length===1?' pièce':' pièces');
  for(const card of grid.children){
    const p = pieces.find(item=>item.id===card.dataset.item);
    card.hidden = !visible.includes(p);
    const btn = card.querySelector('.f-heart');
    btn.setAttribute('aria-pressed',saved.has(p.id));
    btn.setAttribute('aria-label',starLabel(p)+' · '+p.nom);
  }
  empty.hidden = visible.length>0;
  empty.querySelector('p').textContent = sizeFilter.value ? 'Aucune pièce dans cette sélection pour la taille choisie.' : 'Touche le cœur d’une pièce pour la retrouver ici.';
}
grid.innerHTML=pieces.map(p=>`<article data-item="${p.id}">
  <button class="f-open" aria-haspopup="dialog">
    <span class="f-image">${preview(p)}</span>
    <span class="f-family">${families[p.famille]}</span>
    <span class="f-name">${p.nom}</span>
    <span class="f-type">${p.type}</span>
    <span class="f-price">${price(p)}</span>
  </button>
  <button class="f-heart" data-like="${p.id}">${heart}</button></article>`).join('');
function changeLike(p){
  if (saved.has(p.id)) saved.delete(p.id); else saved.add(p.id);
  let msg=p.nom+(saved.has(p.id)?' en favoris.':' retiré des favoris.');
  try {localStorage.setItem(key,JSON.stringify([...saved]))}
  catch {msg+=' Enregistrement limité à cette page.'}
  refresh();
  root.querySelector('#f-notice').textContent=msg;
  if (dialog.open) {
    dialog.querySelector('.f-save').setAttribute('aria-pressed',saved.has(p.id));
    dialog.querySelector('.f-save span').textContent=starLabel(p);
    dialog.querySelector('.f-feedback').textContent=msg;
    dialog.querySelector('.f-nav').hidden=visible.length<2 || !visible.includes(p);
  } else if(!visible.includes(p)) favFilter.focus({preventScroll:true});
}
function showPiece(p){
  current=p;
  const gallery=views(p);
  dialog.innerHTML=`<div class="f-box">
    <div class="row f-close"><button data-close aria-label="Fermer">Fermer</button></div>
    <div class="f-visual">
      <div class="f-image">${preview(p)}</div>
      ${gallery.length>1?`<div class="f-photos" role="group" aria-label="Photos de ${p.nom}">${gallery.map((v,index)=>`<button data-shot="${index}" aria-pressed="${index===0}" aria-label="${v.label}"><img src="${v.src}" alt=""></button>`).join('')}</div>`:''}
      ${p.photo?`<small aria-live="polite">Photo · ${gallery[0].label}</small>`:''}
    </div>
    <div class="f-details">
      <span class="f-family">Avant-première · ${families[p.famille]}</span>
      <h2 tabindex="-1" id="nom-fleur">${p.nom}</h2>
      <strong>${p.type}</strong>
      <p>${p.texte}</p>
      <div class="f-cost">${price(p)} <small>Prix indicatif</small></div>
      <p>Teinte envisagée <i style="background:${p.hex}"></i> ${p.teinte}</p>
      <div class="f-sizes" aria-label="Tailles envisagées">${p.tailles.map(t=>`<span>${t==='Unique'?'Taille unique':t}</span>`).join('')}</div>
      <p>${p.matiere}</p>
      <small>Tailles et composition à confirmer. Les ventes ne sont pas encore ouvertes.</small>
      <a class="f-dress" href="dressing.html?piece=${p.id}">Composer dans le Dressing →</a>
      <button class="f-save main" aria-pressed="${saved.has(p.id)}">${heart} <span>${starLabel(p)}</span></button>
      <span class="f-feedback sr" role="status"></span>
      <div class="f-nav" ${visible.length<2 || !visible.includes(p)?'hidden':''}><button data-step="-1">← Précédent</button><button data-step="1">Suivant →</button></div>
    </div></div>`;
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  dialog.querySelector('h2').focus({preventScroll:true});
}
grid.addEventListener('click',e=>{
  const card=e.target.closest('article');
  if(!card) return;
  const p=pieces.find(item=>item.id===card.dataset.item);
  if(e.target.closest('.f-heart')) changeLike(p);
  else if(e.target.closest('.f-open')) showPiece(p);
});
dialog.addEventListener('click',e=>{
  const btn=e.target.closest('button');
  if(!btn) return;
  if(btn.classList.contains('f-save')) changeLike(current);
  if(btn.dataset.step) showPiece(visible[(visible.indexOf(current)+Number(btn.dataset.step)+visible.length)%visible.length]);
  if(btn.hasAttribute('data-shot')){
    const view=views(current)[Number(btn.dataset.shot)];
    dialog.querySelector('.f-image').innerHTML=preview(current,view);
    dialog.querySelector('.f-visual small').textContent='Photo · '+view.label;
    for(const shot of dialog.querySelectorAll('[data-shot]')) shot.setAttribute('aria-pressed',shot===btn);
  }
});
dialog.addEventListener('close',()=>{if(current&&!visible.includes(current))favFilter.focus({preventScroll:true})});
sizeFilter.onchange=refresh;
favFilter.onclick=()=>{likedOnly=!likedOnly;refresh()};
empty.querySelector('button').onclick=()=>{sizeFilter.value='';likedOnly=false;refresh();favFilter.focus()};
refresh();
root.hidden=false;
window.addEventListener('pageshow', e=>{if (e.persisted) {readLikes();refresh()}});
window.addEventListener('storage', e=>{
  if(e.key!==key) return;
  readLikes();
  refresh();
  if(dialog.open && current) showPiece(current);
});

const deepLink = pieces.find(p=>p.id===new URLSearchParams(location.search).get('modele'));
if (deepLink) showPiece(deepLink);

window.addEventListener('velga-favorites',()=>{readLikes();refresh()});
