import { collection } from './fleur-data.js';
const $=id=>document.getElementById(id);
const dialog=$('account');
const panel=$('v-auth');
const localKey='velga-fleur-favoris-1';
const filter=ids=>collection.filter(p=>Array.isArray(ids)&&ids.includes(p.id)).map(p=>p.id);
function favorites(){
  try{return filter(JSON.parse(localStorage.getItem(localKey)))}
  catch{return []}
}
function device(){
  const n=favorites().length;
  $('v-count').textContent=n+(n===1?' pièce':' pièces');
}
let version=0;
async function request(data){
  const res=await fetch('/api/compte',{cache:'no-store',signal:AbortSignal.timeout(14000),
    ...(data?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)}:{})});
  const result=await res.json();
  if(!res.ok)throw new Error(result.error||'Connexion indisponible.');
  return result;
}
function status(text){$('v-status').textContent=text}
async function run(payload,next){
  const id=++version;
  const buttons=panel.querySelectorAll('button,input');
  buttons.forEach(b=>b.disabled=true);
  status(payload?'Un instant…':'');
  try{
    const result=await request(payload);
    if(id!==version)return;
    status('');
    next(result);
  }catch(e){
    if(id!==version)return;
    if(!payload) panel.innerHTML='<p>Connexion indisponible pour le moment.</p>';
    else status(e.name==='Error'?e.message:'Service indisponible. Réessaie dans un instant.');
  }finally{buttons.forEach(b=>b.disabled=false)}
}
function emailForm(){
  panel.innerHTML=`<h3>Ton espace privé</h3>
    <p>Reçois un code pour te connecter ou créer ton compte et retrouver tes favoris sur un autre appareil.</p>
    <form><label for="v-email">Adresse e-mail</label>
    <input required type="email" name="email" maxlength="254" id="v-email" autocomplete="email" placeholder="toi@exemple.fr">
    <button class="main">Recevoir mon code</button></form>
    <a class="v-help" href="/aide#donnees">Utilisation de mes données</a>`;
  panel.querySelector('form').onsubmit=e=>{
    e.preventDefault();
    const email=$('v-email').value.trim();
    run({action:'send',email},()=>codeForm(email));
  };
}
function codeForm(email){
  panel.innerHTML=`<h3>Vérifie tes e-mails</h3><p id="v-sent"></p>
    <form><label for="v-code">Code à usage unique</label>
    <input id="v-code" name="code" type="text" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6,10}" maxlength="10" required>
    <button class="main">Valider mon code</button></form>
    <button id="v-back">Changer d’adresse ou renvoyer un code</button>`;
  $('v-sent').textContent='Entre le code envoyé à '+email+'.';
  $('v-code').focus();
  panel.querySelector('form').onsubmit=e=>{
    e.preventDefault();
    run({action:'verify',email,code:$('v-code').value.trim()},display);
  };
  $('v-back').onclick=()=>{status('');emailForm();$('v-email').focus()};
}
function display({enabled,user}){
  if(!enabled){
    panel.innerHTML='<h3>Ton espace privé</h3><p>La connexion par e-mail ouvrira bientôt. En attendant, retrouve ta sélection sur cet appareil.</p>';
    return;
  }
  if(!user)return emailForm();
  const saved=filter(user.favorites);
  panel.innerHTML=`<h3>Mon profil</h3><p id="v-user"></p>
    <p>${saved.length} favori${saved.length===1?'':'s'} sur ton compte. Enregistrer remplace la liste du compte par celle de cet appareil.</p>
    <button class="main" id="v-save">Enregistrer mes favoris</button>
    ${saved.length?'<button id="v-get">Ajouter ceux du compte à cet appareil</button>':''}
    <button id="v-logout">Me déconnecter</button>`;
  $('v-user').textContent=user.email;
  $('v-save').onclick=()=>{
    const ids=favorites();
    if(saved.some(id=>!ids.includes(id))&&!confirm('Remplacer les favoris du compte par ceux de cet appareil ?'))return;
    run({action:'favorites',favorites:ids},r=>{display(r);status('Favoris enregistrés sur ton compte.')});
  };
  if($('v-get'))$('v-get').onclick=()=>{
    try{
      localStorage.setItem(localKey,JSON.stringify(filter([...saved,...favorites()])));
      window.dispatchEvent(new Event('velga-favorites'));
      device();
      status('Favoris ajoutés sur cet appareil.');
    }catch{status('Stockage indisponible sur cet appareil.')}
  };
  $('v-logout').onclick=()=>run({action:'logout'},r=>{display(r);status('Déconnexion effectuée. Les favoris locaux restent sur cet appareil.')});
}
function open(){
  device();
  panel.innerHTML='<p>Ouverture de ton espace…</p>';
  dialog.showModal();
  run(null,display);
}
$('openAccount').onclick=open;
dialog.addEventListener('close',()=>{version++;panel.replaceChildren();status('')});
window.addEventListener('pagehide',()=>{version++;panel.replaceChildren();status('')});
window.addEventListener('pageshow',e=>{if(e.persisted&&dialog.open)open()});
if(location.hash==='#compte')open();
