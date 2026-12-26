import { collection } from './fleur-data.js';
import { views, preview } from './galerie.js';

const el = id=>document.getElementById(id);
const tabs = document.querySelector('.cab-tabs');
const key = 'velga-cabine-1';
const likes = 'velga-fleur-favoris-1';
const limit = 5;
const find = id=>collection.find(p=>p.id===id);
const euro = n=>(n/100).toLocaleString('fr-FR',{style:'currency',currency:'EUR'});
const read = k=>{try {const a=JSON.parse(localStorage.getItem(k));return Array.isArray(a)?a:null} catch {return null}};
const initial = p=>({id:p.id,size:p.tailles.length===1?p.tailles[0]:''});
const url = new URL(location.href);
const requested = find(url.searchParams.get('piece'));
let onlyLiked=false;
let look=[];
function restore(){
  const saved=read(key);
  if (!saved) return false;
  look=[];
  for(const entry of saved){
    const p=find(entry?.id);
    if(!p||look.some(x=>x.id===p.id)) continue;
    look.push(p.tailles.includes(entry.size)?{id:p.id,size:entry.size}:initial(p));
    if(look.length===limit)break;
  }
  return true;
}
function status(text){el('cab-status').textContent=text}
function save(msg){
  try {localStorage.setItem(key,JSON.stringify(look));status(msg+' Enregistré sur cet appareil.')}
  catch {status(msg+' Sauvegarde indisponible sur cet appareil.')}
}
function add(p){
  if(look.some(x=>x.id===p.id)) return status(p.nom+' est déjà dans ta sélection.');
  if(look.length>=limit) return status('Retire une pièce pour ajouter '+p.nom+'.');
  look.unshift(initial(p));
  save(p.nom+' ajouté.');
}
function renderSelection(){
  el('cab-count').textContent=look.length+' / '+limit;
  el('cab-price').textContent=euro(look.reduce((sum,x)=>sum+find(x.id).prix,0));
  el('cab-look').innerHTML=look.map(({id,size})=>{
    const p=find(id);
    return `<article class="cab-row">
      <a href="boutique.html?modele=${id}" aria-label="Fiche de ${p.nom}" class="cab-photo">${preview(p)}</a>
      <div><a class="cab-name" href="boutique.html?modele=${id}">${p.nom}</a>
        <p>${euro(p.prix)} · ${p.teinte}</p>
        ${p.photo&&views(p)[0].label.split(' · ')[0]!==p.teinte?`<small>Photo en ${views(p)[0].label.toLowerCase()}</small>`:''}
        <select data-sizing="${id}" aria-label="Taille de ${p.nom}">
          ${p.tailles.length>1?'<option value="">Taille</option>':''}
          ${p.tailles.map(t=>`<option value="${t}" ${t===size?'selected':''}>${t==='Unique'?'Taille unique':t}</option>`).join('')}
        </select>
      </div>
      <button data-remove-piece="${id}" aria-label="Retirer ${p.nom}">×</button></article>`;
  }).join('') || '<p>Choisis ta première pièce dans la collection.</p>';
}
function renderGrid(){
  const fav=read(likes)||[];
  const items=collection.filter(p=>!onlyLiked||fav.includes(p.id));
  const btn=el('cab-favs');
  btn.textContent=(onlyLiked?'♥':'♡')+' Favoris ('+collection.filter(p=>fav.includes(p.id)).length+')';
  btn.setAttribute('aria-pressed',onlyLiked);
  el('cab-empty').hidden=items.length>0;
  el('cab-grid').innerHTML=items.map(p=>{
    const picked=look.some(x=>x.id===p.id);
    return `<button data-choose="${p.id}" aria-pressed="${picked}" aria-label="${picked?'Retirer':'Ajouter'} ${p.nom}">
      <span class="cab-photo">${preview(p)}<b>${picked?'✓':'+'}</b></span>
      <span class="cab-name">${p.nom}</span>${euro(p.prix)}</button>`;
  }).join('');
}
function render(){renderSelection();renderGrid()}
function toggle(p,trigger){
  if(look.some(x=>x.id===p.id)){
    look=look.filter(x=>x.id!==p.id);
    save(p.nom+' retiré.');
  } else if(look.length===limit){
    status('Retire une pièce pour ajouter '+p.nom+'.');
    el('cab-status').scrollIntoView({block:'center'});
    return;
  } else add(p);
  render();
  if(trigger==='grid') el('cab-grid').querySelector('[data-choose="'+p.id+'"]').focus({preventScroll:true});
  else (el('cab-look').querySelector('button')||el('cab-favs')).focus({preventScroll:true});
}
el('cabine').addEventListener('click',e=>{
  const btn=e.target.closest('button');
  if(!btn)return;
  if(btn.id==='cab-favs'){onlyLiked=!onlyLiked;renderGrid()}
  if(btn.dataset.choose)toggle(find(btn.dataset.choose),'grid');
  if(btn.dataset.removePiece)toggle(find(btn.dataset.removePiece),'row');
});
el('cab-look').addEventListener('change',e=>{
  const row=look.find(x=>x.id===e.target.dataset.sizing);
  if(row){row.size=e.target.value;save('Taille mise à jour.')}
});
function switchPanel(id){
  for(const btn of tabs.children){
    const panel=el(btn.getAttribute('aria-controls'));
    panel.hidden=panel.id!==id;
    btn.setAttribute('aria-pressed',!panel.hidden);
  }
}
tabs.addEventListener('click',e=>{
  const id=e.target.closest('button')?.getAttribute('aria-controls');
  if(id)switchPanel(id);
});
if(!restore()&&!requested)look=collection.slice(0,2).map(initial);
if(requested){
  add(requested);
  url.searchParams.delete('piece');
  history.replaceState(history.state,'',url);
}
render();
switchPanel(location.hash==='#essentiels'?'essentiels':'cabine');
tabs.hidden=false;
window.addEventListener('pageshow',e=>{if(e.persisted){restore();render()}});
window.addEventListener('storage',e=>{
  if(e.key===likes)renderGrid();
  if(e.key===key){if(!restore())look=[];render();status('Sélection mise à jour.')}
});

window.addEventListener('velga-favorites',renderGrid);
