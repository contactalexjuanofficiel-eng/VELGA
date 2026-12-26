{
const $=i=>document.getElementById(i),eur=n=>n.toLocaleString('fr-FR',{style:'currency',currency:'EUR'});
const C={noir:['Noir','#1c1216'],bordeaux:['Bordeaux','#641030'],rouge:['Rouge','#a80f2c'],rose:['Rose poudré','#cf8f98']};
const G={culottes:'Les Douces',ensembles:'Les Accordées',nuit:'Les Nocturnes',sexy:'Les Interdites',bas:'Les Soyeuses'};
const letters=['XS','S','M','L','XL'],bra=['S','M','L','XL'];
const brief='M62 92Q150 112 238 92L234 122Q182 152 170 212Q150 222 130 212Q118 152 66 122Z';
const cups='M56 66Q100 50 140 92L150 100L160 92Q200 50 244 66Q238 122 188 122Q166 120 150 104Q134 120 112 122Q62 122 56 66Z';
const P=[
{id:'culotte',g:'culottes',n:'Culotte simple',p:12,d:"La culotte de tous les jours, à taille confortable.",s:letters,f:[brief],l:'M66 106Q150 126 234 106'},
{id:'lot3',g:'culottes',n:'Lot de 3 culottes',p:29,d:"Trois culottes simples de la même couleur.",s:letters,f:[brief],l:'M66 106Q150 126 234 106',three:1},
{id:'tanga',bow:[150,129],g:'culottes',n:'Tanga en dentelle',p:15,d:"Un tanga en dentelle, échancré sur les hanches.",s:letters,lace:1,f:['M48 104Q150 142 252 104L250 118Q190 150 162 214Q150 222 138 214Q110 150 50 118Z'],l:'M48 104Q150 142 252 104'},
{id:'ensemble',bow:[150,101],g:'ensembles',n:'Ensemble en dentelle',p:39,d:"Soutien-gorge et culotte en dentelle assortis.",s:bra,lace:1,f:[cups,'M82 180Q150 196 218 180L214 200Q176 222 164 258Q150 266 136 258Q124 222 86 200Z'],l:'M56 66L70 24M244 66L230 24'},
{id:'nuisette',bow:[150,114],g:'nuit',n:'Nuisette',p:39,d:"Courte, à fines bretelles, avec un décolleté en V.",s:bra,f:['M100 66Q125 60 150 112Q175 60 200 66L204 118Q192 150 228 254Q150 276 72 254Q108 150 96 118Z'],l:'M100 66L108 22M200 66L192 22M102 132Q150 148 198 132'},
{id:'body',bow:[150,152],g:'sexy',n:'Body en dentelle',p:45,d:"Décolleté plongeant et jambes très échancrées.",s:bra,lace:1,f:['M92 54Q120 52 150 148Q180 52 208 54Q214 100 196 140Q192 168 228 196Q178 214 164 262Q150 268 136 262Q122 214 72 196Q108 168 104 140Q86 100 92 54Z'],l:'M92 54L102 20M208 54L198 20M106 152Q150 166 194 152'},
{id:'jarretelles',bow:[150,101],g:'sexy',n:'Ensemble porte-jarretelles',p:49,d:"Soutien-gorge, porte-jarretelles et string assortis.",s:bra,lace:1,f:[cups,'M84 150Q150 164 216 150L220 184Q150 198 80 184Z','M112 204Q150 214 188 204L158 238Q150 244 142 238Z'],l:'M56 66L70 24M244 66L230 24M94 185L84 268M122 190L118 268M178 190L182 268M206 185L216 268'},
{id:'collant',g:'bas',n:'Collant voile',p:9,s:bra,d:"Un collant fin et transparent, qui se porte avec tout."},
{id:'resille',g:'bas',n:'Collant résille',p:10,s:bra,d:"Un collant en résille, pour relever une tenue."},
{id:'bas',g:'bas',n:'Bas autofixants',p:12,s:bra,d:"Des bas à large bande de maintien, sans porte-jarretelles."}];
const art=(p,c,cls='')=>`<svg class="${cls}" viewBox="0 0 300 400" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${p.n}, couleur ${C[c][0]} (photo à venir)"><image href="img/${c}.jpg" width="300" height="400" preserveAspectRatio="xMidYMid slice"/><rect x="14" y="14" width="272" height="372" fill="none" stroke="#e6d3ae" stroke-opacity=".55"/><text x="150" y="212" text-anchor="middle" font-family="Bodoni Moda,serif" font-size="54" fill="#fff" style="paint-order:stroke" stroke="#1d0a12" stroke-opacity=".25" stroke-width="6">V</text><text x="150" y="362" text-anchor="middle" font-family="Jost,sans-serif" font-size="10" letter-spacing="4" fill="#fff" stroke="#1d0a12" stroke-opacity=".45" stroke-width="3" style="paint-order:stroke">PHOTO À VENIR</text></svg>`;
const pageCat=document.body.dataset.cat;const asked=new URLSearchParams(location.search).get('couleur');
let selection=Object.hasOwn(C,asked)?asked:'noir',color,cat=pageCat||'',cart=[],cur,size;
const load=()=>{try{const c=JSON.parse(localStorage.getItem('velga-cart-2'));cart=!Array.isArray(c)?[]:c.filter(x=>P.some(p=>p.id===x.id&&p.s.includes(x.s))&&Object.hasOwn(C,x.c)&&Number.isInteger(x.q)&&x.q>0&&x.q<=10)}catch{}};load();
const pick=()=>Object.keys(C).map(k=>`<button data-c="${k}" aria-pressed="${k===color}"><i style="background:${C[k][1]}"></i>${C[k][0]}</button>`).join('');
const shop=()=>{if($('grid'))$('grid').innerHTML=P.filter(p=>!cat||p.g===cat).map(p=>`<button class="card" data-p="${p.id}">${art(p,selection)}<small>${G[p.g]}</small><h2>${p.n}</h2><b>${eur(p.p)}</b></button>`).join('')};
const sheet=()=>{$('prod').innerHTML=`<div class="sheet"><button class="x" data-close aria-label="Fermer">Fermer</button>${art(cur,color,'shot')}<div><h2>${cur.n}</h2><span class="price">${eur(cur.p)}</span><p>${cur.d}</p><div class="pick" role="group" aria-label="Couleur">${pick()}</div><div class="sizes" role="group" aria-label="Taille">${cur.s.map(s=>`<button data-s="${s}" aria-pressed="${s===size}">${s}</button>`).join('')}</div><p id="sizeHint" role="status">Les mesures de chaque taille seront indiquées avant l’ouverture.</p><button class="main add" data-add>Ajouter au panier</button></div></div>`};
const draw=()=>{try{localStorage.setItem('velga-cart-2',JSON.stringify(cart))}catch{}
const g=x=>P.find(p=>p.id===x.id);$('count').textContent=cart.reduce((a,x)=>a+x.q,0);$('total').textContent=eur(cart.reduce((a,x)=>a+x.q*g(x).p,0));refreshPay();$('msg').hidden=true;
$('lines').innerHTML=cart.map((x,i)=>`<div class="line">${art(g(x),x.c)}<div><b>${g(x).n}</b><br>${C[x.c][0]}, ${x.s}<div class="row"><span class="qty"><button data-q="-1" data-i="${i}" aria-label="Retirer un article : ${g(x).n}">−</button>${x.q}<button data-q="1" data-i="${i}" aria-label="Ajouter un article : ${g(x).n}">+</button></span><span>${eur(x.q*g(x).p)}</span></div></div></div>`).join('')||'<p>Ton panier est vide. Choisis une pièce dans la boutique.</p>'};
document.addEventListener('click',e=>{const b=e.target.closest('button');
if(e.target.tagName==='DIALOG')return e.target.close();if(!b)return;const d=b.dataset;
if(d.c){color=d.c;sheet();$('prod').querySelector(`[data-c=${color}]`).focus()}
else if(d.p){color=Object.hasOwn(C,d.previewColor)?d.previewColor:selection;cur=P.find(p=>p.id===d.p);size=cur.s.length===1?cur.s[0]:'';sheet();$('prod').showModal()}
else if(d.s){size=d.s;sheet();$('prod').querySelector('.sizes [aria-pressed=true]').focus()}
else if('add'in d){if(!size){$('sizeHint').textContent='Choisis ta taille.';$('prod').querySelector('.sizes button').focus();return}const x=cart.find(x=>x.id===cur.id&&x.c===color&&x.s===size);x?x.q=Math.min(10,x.q+1):cart.push({id:cur.id,c:color,s:size,q:1});draw();$('prod').close();if($('quiz').open)$('quiz').close();$('cart').showModal()}
else if(d.q){const x=cart[d.i];x.q=Math.min(10,x.q+ +d.q);if(x.q<1)cart.splice(d.i,1);draw();($('lines').querySelector(`[data-i="${d.i}"][data-q="${d.q}"]`)||$('cart').querySelector('[data-close]')).focus()}
else if('close'in d)b.closest('dialog').close();
else if(b.id==='openCart')$('cart').showModal();
else if(b.id==='pay')pay()});
const notice=$('cart').querySelector('.soon-pay');
let stripeMode=false,busy=false,shipping=0,returning=false;
function refreshPay(){
  $('pay').disabled=!cart.length||!stripeMode||busy;
  $('pay').textContent=busy?'Ouverture…':stripeMode?'Tester avec Stripe':'Paiement fermé';
  const total=cart.reduce((sum,x)=>sum+x.q*P.find(p=>p.id===x.id).p,0);
  notice.textContent=stripeMode?
    `Test uniquement · Utilise des données fictives. Livraison simulée ${eur(shipping/100)}. Total du test ${eur(total+shipping/100)}. Aucun débit ni envoi.`:
    'Les ventes ne sont pas encore ouvertes. Ton panier est conservé.';
}
function sayPay(t){$('msg').textContent=t;$('msg').hidden=false}
async function checkMode(){
  try{
    const res=await fetch('/api/checkout',{cache:'no-store',signal:AbortSignal.timeout(7000)});
    const mode=await res.json();
    stripeMode=res.ok&&mode.enabled===true&&Number.isSafeInteger(mode.shipping);
    shipping=mode.shipping;
  }catch{stripeMode=false}
  refreshPay();
}
async function stripe(payload){
  const res=await fetch('/api/checkout',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),signal:AbortSignal.timeout(15000)});
  const result=await res.json();
  if(!res.ok)throw new Error('Stripe indisponible');
  return result;
}
async function pay(){
  if(!cart.length||!stripeMode||busy||returning)return;
  busy=true;refreshPay();
  try{
    const result=await stripe({items:cart.map(x=>({id:x.id,color:x.c,size:x.s,quantity:x.q}))});
    if(new URL(result.url).origin!=='https://checkout.stripe.com')throw new Error();
    location.assign(result.url);
  }catch{sayPay('Impossible de lancer le test. Ton panier est conservé.');busy=false;refreshPay()}
}
async function checkReturn(){
  const url=new URL(location.href);
  const status=url.searchParams.get('retour');
  if(!['stripe','annule'].includes(status))return;
  const sessionId=url.searchParams.get('session_id');
  url.searchParams.delete('retour');
  url.searchParams.delete('session_id');
  history.replaceState(history.state,'',url);
  $('cart').showModal();
  if(status==='annule')return sayPay('Test annulé. Ton panier est conservé.');
  returning=true;busy=true;refreshPay();
  sayPay('Vérification du test auprès de Stripe…');
  try{
    const result=await stripe({action:'verify',sessionId});
    sayPay(result.confirmed===true?'Simulation Stripe réussie. Aucun débit, aucune commande. Ton panier est conservé.':'Test non confirmé. Aucune commande réelle.');
  }catch{sayPay('Impossible de confirmer le test. Aucune commande réelle.')}
  finally{busy=false;returning=false;refreshPay()}
}
new MutationObserver(()=>{if($('cart').open)checkMode()}).observe($('cart'),{attributes:true,attributeFilter:['open']});
addEventListener('pageshow',e=>{if(e.persisted){busy=false;refreshPay();if($('cart').open)checkMode()}});
shop();draw();
if($('coeurs')&&typeof mountHearts==='function')mountHearts({products:P,colors:C,eur,art});
if($('looks')){
  mountDressing({products:P,colors:C,eur,addAll(items){
    // Contrôler l’ensemble avant de modifier le panier, y compris les doublons.
    load();
    const next=cart.map(line=>({...line}));
    for(const {id,c,s} of items){
      const line=next.find(x=>x.id===id&&x.c===c&&x.s===s);
      if(line){
        if(line.q>=10)return 'Limite de 10 exemplaires par taille et couleur. Le panier reste inchangé.';
        line.q++;
      }else next.push({id,c,s,q:1});
    }
    if(next.length>30)return 'Ton panier dépasserait 30 références. Retire quelques pièces avant de continuer.';
    cart=next;
    draw();
    $('cart').showModal();
  }});
}
const openHash=()=>{const t=location.hash&&$(location.hash.slice(1));if(t&&t.tagName==='DETAILS')t.open=true};addEventListener('hashchange',openHash);openHash();
let pushed=false;history.scrollRestoration='auto';
const sync=()=>{const open=!!document.querySelector('dialog[open]');if(open&&!pushed){history.scrollRestoration='manual';history.pushState({velga:1},'');pushed=true}else if(!open&&pushed){pushed=false;history.back()}};
new MutationObserver(sync).observe(document.body,{subtree:true,attributes:true,attributeFilter:['open']});
addEventListener('popstate',()=>{setTimeout(()=>{if(!pushed)history.scrollRestoration='auto'});if(pushed){pushed=false;document.querySelectorAll('dialog[open]').forEach(x=>x.close())}});
// Conseillère. Seule la couleur choisie accompagne la visite de la boutique.
const satin=k=>`<span class="swatch"><img src="img/${k}.jpg" alt=""></span>`;
const questions=[
  {label:'Ton envie',title:'Qu’est-ce qui te ferait plaisir ?',intro:'Je te propose deux pièces en quatre questions.',options:[
    ['jour','Un essentiel','Pour tous les jours','rose'],
    ['duo','Un ensemble','Des pièces qui se répondent','noir'],
    ['soir','Une tenue de nuit','Pour prolonger la soirée','bordeaux'],
    ['oser','Une pièce qui ose','Pour changer de mes habitudes','rouge']
  ]},
  {label:'Ton style',title:'Quel détail te fait craquer ?',options:[
    ['sobre','Les lignes épurées','Le charme de la simplicité','ivoire'],
    ['dentelle','La dentelle','Un jeu de transparence','bordeaux'],
    ['coupe','Les découpes','Un dos, un décolleté, une échancrure','noir']
  ]},
  {label:'Ta couleur',title:'Quelle nuance te ressemble ?',options:
    Object.entries(C).map(([k,[name]])=>[k,name,'',k])},
  {label:'Ton confort',title:'Dans quelle coupe te sens-tu bien ?',options:[
    ['doux','Confort avant tout','Je préfère les coupes couvrantes','rose'],
    ['equilibre','Entre les deux','Un détail qui dévoile juste assez','bordeaux'],
    ['libre','Très échancrée','J’aime les coupes plus audacieuses','rouge']
  ]}
];
// Affinités éditoriales fondées sur les coupes du catalogue, sans diagnostic de taille.
const profiles={
  culotte:[['jour'],['sobre'],['doux'],'Une coupe simple, avec une taille confortable pour le quotidien.'],
  lot3:[['jour'],['sobre'],['doux'],'Trois culottes dans ta nuance, pour retrouver la même coupe plusieurs jours de suite.'],
  tanga:[['jour','oser'],['dentelle','coupe'],['libre'],'La dentelle suit l’échancrure sur les hanches.'],
  ensemble:[['duo'],['dentelle'],['doux','equilibre'],'Le soutien-gorge et la culotte se répondent dans la même dentelle.'],
  nuisette:[['soir'],['sobre','coupe'],['doux','equilibre'],'Les fines bretelles et le décolleté en V dessinent une ligne légère pour la nuit.'],
  body:[['oser','soir'],['dentelle','coupe'],['libre'],'Une seule pièce associe décolleté plongeant et jambes très échancrées.'],
  jarretelles:[['duo','oser'],['coupe'],['libre','equilibre'],'Le porte-jarretelles complète le duo soutien-gorge et string.']
};
const fittingDialog=$('quiz');
let answers=[],step=0;
function suggestions(){
  const [mood,style,tone,fit]=answers;
  const rank=p=>{
    const [moods,styles,fits]=profiles[p.id];
    return 6*moods.includes(mood)+3*styles.includes(style)+4*fits.includes(fit);
  };
  const ranking=P.filter(p=>Object.hasOwn(profiles,p.id)).sort((a,b)=>rank(b)-rank(a));
  // La seconde proposition couvre en priorité ce qui manque à la première.
  const first=ranking[0];
  const prefs=[mood,style,fit];
  const matches=(p,i)=>profiles[p.id][i].includes(prefs[i]);
  const missing=[0,2,1].filter(i=>!matches(first,i));
  const other=ranking.slice(1).find(p=>missing.every(i=>matches(p,i)))||
    ranking.slice(1).find(p=>matches(p,missing[0]))||ranking[1];
  const reasons={
    jour:'Pour le quotidien',duo:'Pour tout assortir',soir:'Pour la nuit',oser:'Pour oser',
    sobre:'Pour ses lignes épurées',dentelle:'Pour la dentelle',coupe:'Pour la découpe',
    doux:'Pour ton confort',equilibre:'Pour le juste milieu',libre:'Pour son échancrure'
  };
  const reason=missing.find(i=>matches(other,i));
  return `
    <p class="advice">Je te propose ces deux pièces en ${C[tone][0].toLowerCase()}. Tu peux essayer une autre couleur sur chaque fiche.</p>
    ${[first,other].map((p,i)=>`<button class="suggestion" data-p="${p.id}" data-preview-color="${tone}">
      ${satin(tone)}
      <span><small>${i?(reasons[prefs[reason]]||'Une autre idée'):'Mon premier choix'}</small><strong>${p.n}</strong>
      ${profiles[p.id][3]}<b>Voir la pièce · ${eur(p.p)}</b></span>
    </button>`).join('')}
    <button class="main" data-quiz="all">Voir toute la collection</button>
    <button class="redo" data-quiz="restart">Recommencer</button>`;
}
function quizPage(){
  const q=questions[step];
  const chosen=questions.slice(0,step).map(({options},i)=>options.find(o=>o[0]===answers[i])[1]);
  fittingDialog.innerHTML=`<div class="adviser">
    <div class="row">
      <button data-quiz="${step?'back':'all'}">${step?'Retour':'Tout voir'}</button>
      <img src="logo/velga-mot.svg" alt="VELGA Lingerie" width="90" height="28">
      <button data-close>Fermer</button>
    </div>
    <div class="path" aria-hidden="true">${questions.map((_,i)=>`<span class="${i<=step?'done':''}"></span>`).join('')}</div>
    <p class="step" id="quizStep">${q?`Étape ${step+1} sur 4 · ${q.label}`:'Trouver ma Velga'}</p>
    <h2 tabindex="-1" aria-describedby="quizStep">${q?q.title:'Ta sélection'}</h2>
    <p class="recap">${chosen.length?chosen.join(' · '):q.intro}</p>
    ${q?q.options.map(([value,name,detail,img])=>`
      <button class="choice" data-quiz="choose" data-v="${value}" aria-pressed="${answers[step]===value}">
        <span>${name}${detail?`<small>${detail}</small>`:''}</span>${satin(img)}
      </button>`).join(''):suggestions()}
  </div>`;
  fittingDialog.scrollTop=0;
  fittingDialog.querySelector('h2').focus({preventScroll:true});
}
function askCat(){answers=[];step=0;quizPage()}
$('goQuiz').onclick=()=>{fittingDialog.showModal();askCat()};
fittingDialog.addEventListener('click',e=>{
  const b=e.target.closest('[data-quiz]');
  if(!b)return;
  const {quiz,v}=b.dataset;
  if(quiz==='restart')return askCat();
  if(quiz==='all')return location.replace('boutique.html'+(answers[2]?'?couleur='+answers[2]:''));
  if(quiz==='back'&&step>0)step--;
  if(quiz==='choose')answers[step++]=v;
  quizPage();
});

// Présenter les pièces directement, sans faire défiler de nouveau la bannière.
if($('grid')&&Object.hasOwn(C,asked)&&Object.hasOwn(G,pageCat)){
  const head=document.querySelector('.head');
  head.classList.add('selection');
  head.querySelector('p').remove();
  head.insertAdjacentHTML('afterbegin','<span class="kicker">Ta sélection</span>');
  head.insertAdjacentHTML('beforeend',`
    <div class="tones" role="group" aria-label="Changer de couleur">
      ${Object.keys(C).map(k=>`<button aria-label="${C[k][0]}" aria-pressed="${k===selection}" data-tone="${k}">${satin(k)}</button>`).join('')}
    </div>
    <p role="status">${C[selection][0]}</p>`);
  const tones=head.querySelector('.tones');
  tones.addEventListener('click',e=>{
    const button=e.target.closest('[data-tone]');
    if(!button||button.dataset.tone===selection)return;
    selection=button.dataset.tone;
    for(const option of tones.children)option.setAttribute('aria-pressed',option===button);
    head.querySelector('[role=status]').textContent=C[selection][0];
    const url=new URL(location.href);
    url.searchParams.set('couleur',selection);
    history.replaceState(history.state,'',url);
    shop();
  });
}
// réglages d’accessibilité, mémorisés sur l’appareil
const A={big1:'Texte plus grand',big2:'Texte très grand',contrast:'Contraste élevé',mono:'Sans couleurs',font:'Police lisible',space:'Texte aéré',links:'Liens soulignés',targets:'Gros boutons',still:'Sans animations'};
let prefs=[];try{const v=JSON.parse(localStorage.getItem('velga-a11y'));if(Array.isArray(v))prefs=v.filter(k=>Object.hasOwn(A,k))}catch{}
const apply=()=>{for(const k in A)document.documentElement.classList.toggle('a11y-'+k,prefs.includes(k));
$('opts').innerHTML=Object.entries(A).map(([k,n])=>`<button data-a="${k}" aria-pressed="${prefs.includes(k)}">${n}</button>`).join('');
try{localStorage.setItem('velga-a11y',JSON.stringify(prefs))}catch{}};
$('a11yBtn').onclick=()=>$('a11y').showModal();
$('a11yReset').onclick=()=>{prefs=[];apply()};
$('opts').addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;e.stopPropagation();const k=b.dataset.a;
if(prefs.includes(k))prefs=prefs.filter(x=>x!==k);else prefs=[...prefs.filter(x=>!(k.startsWith('big')&&x.startsWith('big'))),k];
apply();$('opts').querySelector(`[data-a=${k}]`).focus()});
apply();
addEventListener('pageshow',e=>{if(e.persisted)$('quiz').close()});

// Apparition au défilement (sans JavaScript, tout reste visible).
if('IntersectionObserver'in window){
const seen=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('on');seen.unobserve(e.target)}}),{threshold:.12});
document.querySelectorAll('.intro,.chapter,.maison>*,.perks>div,.card,.head>*,details,footer .cols>*').forEach((el,i)=>{el.style.setProperty('--d',(i%4)*.09+'s');el.classList.add('rv');seen.observe(el)});
}
// Le compteur du panier rebondit à chaque ajout.
const count=document.getElementById('count');
if(count)new MutationObserver(()=>{count.classList.remove('bump');void count.offsetWidth;count.classList.add('bump')}).observe(count,{childList:true,characterData:true,subtree:true});

// Assistante : la fenêtre du bonhomme devient une discussion, avec un onglet « Affichage ».
const box=document.getElementById('a11y');
if(box){
const opts=$('opts'),reset=$('a11yReset');
$('a11yBtn').setAttribute('aria-label',"Parler à l’assistante et régler l’affichage");
box.setAttribute('aria-label','Assistante Giulia');
box.innerHTML=`<div class="as"><div class="as-head"><span class="as-mono" aria-hidden="true">G</span><div class="as-name"><h2 tabindex="-1" autofocus>Giulia</h2><small>Assistante IA</small></div><button data-close>Fermer</button></div>
<div class="as-tabs"><button data-tab="chat" aria-pressed="true">Discuter</button><button data-tab="view" aria-pressed="false">Affichage</button></div>
<div id="asChat"><div class="as-log" id="asLog" role="log" aria-live="polite"></div><div class="as-chips" id="asChips"></div>
<form id="asForm"><input id="asInput" aria-label="Ta question" placeholder="Pose ta question..." maxlength="500" autocomplete="off"><button class="main">Envoyer</button></form>
<p class="as-note">Une IA peut se tromper. N’écris rien de personnel.</p></div>
<div id="asView" hidden></div></div>`;
$('asView').append(opts,reset);
const log=$('asLog');let talk=[],busy=false;
try{const v=JSON.parse(sessionStorage.getItem('velga-chat'));if(Array.isArray(v))talk=v.filter(m=>m&&typeof m.content==='string')}catch{}
const bubble=(role,text)=>{const p=document.createElement('p');p.className='msg '+role;p.textContent=text;log.append(p);log.scrollTop=log.scrollHeight;return p};
const say=text=>{const p=bubble('assistant',''),words=text.split(/(\s+)/),step=Math.min(.045,1.8/words.length);
words.forEach((w,i)=>{if(!w.trim()){p.append(w);return}const s=document.createElement('span');s.className='w';s.textContent=w;s.style.animationDelay=i*step+'s';p.append(s)});
log.scrollTop=p.offsetHeight>log.clientHeight?p.offsetTop-log.offsetTop-10:log.scrollHeight;return p};
const typing=()=>{const p=bubble('assistant wait','');p.innerHTML='<i></i><i></i><i></i><span class="sr">Giulia écrit</span>';box.querySelector('.as-head').classList.add('thinking');return p};
const keep=(role,content)=>{talk.push({role,content:content.slice(0,600)});talk=talk.slice(-12);try{sessionStorage.setItem('velga-chat',JSON.stringify(talk))}catch{}};
bubble('assistant',"Bonjour, je suis Giulia. Une question sur les pièces, les tailles, la livraison ou les retours ? Je peux aussi agrandir le texte.");
talk.forEach(m=>bubble(m.role,m.content));
const chips=['Aide-moi à choisir','Quelle taille prendre ?','La livraison ?','Les retours ?','Texte plus grand'];
$('asChips').innerHTML=chips.map(c=>`<button type="button">${c}</button>`).join('');
// Demandes d’affichage comprises sur place, sans appeler l’IA.
const commands=[[/r[ée]initialise|affichage normal/i,null],[/(texte|[ée]cris).*(tr[èe]s|encore).*(grand|gros)/i,'big2'],[/(texte|[ée]cris|police).*(grand|gros)|agrandi[sr]? (le|la|les)? ?(texte|[ée]criture|police|lettres)|^ *agrandis? *$/i,'big1'],[/(mets?|active|ajoute|plus de|fort|[ée]lev[ée]).*contraste|contraste (fort|[ée]lev[ée])|^ *contraste *$/i,'contrast'],[/sans couleur|noir et blanc/i,'mono'],[/(sans|arr[êe]te|coupe|stop).*(animation|bouge)/i,'still'],[/souligne/i,'links'],[/gros bouton/i,'targets'],[/police lisible/i,'font']];
const off=[[/texte|[ée]criture|police|lettres/i,['big1','big2','font','space']],[/contraste/i,['contrast']],[/couleur|noir et blanc/i,['mono']],[/soulign/i,['links']],[/gros bouton/i,['targets']]];
const command=q=>{
if(/enl[èe]ve|d[ée]sactive|retire|supprime|remets?|plus petit|r[ée]duis|trop (grand|gros)/i.test(q)){const hit=off.find(([re])=>re.test(q));if(hit){prefs=prefs.filter(x=>!hit[1].includes(x));apply();return "C’est fait, le réglage est retiré."}}
const c=commands.find(([re])=>re.test(q));if(!c)return;const k=c[1];
if(!k)prefs=[];else{if(k==='big1'||k==='big2')prefs=prefs.filter(x=>x!=='big1'&&x!=='big2');if(!prefs.includes(k))prefs.push(k)}
apply();return k?"C’est fait. Pour revenir en arrière, ouvre « Affichage » ou écris « affichage normal ».":"C’est fait, l’affichage est revenu à la normale."};
// Réponses de secours quand l’IA ne répond pas.
const help=[[/taille/i,"Le guide des tailles n’est pas encore publié. Les culottes vont de XS à XL ; les ensembles, la nuisette, le body, les collants et les bas de S à XL."],[/livr|d[ée]lai|exp[ée]di/i,"Les frais et le délai de livraison en France seront affichés avant le paiement. Ils ne sont pas encore fixés."],[/retour|rembours|[ée]change/i,"Tu as 14 jours après réception. Pour l’hygiène, un article scellé puis descellé n’est pas repris."],[/mati[èe]re|coton|dentelle|composition/i,"La composition exacte sera indiquée sur chaque fiche avant l’ouverture."],[/pai|carte|commande/i,"Le paiement n’est pas encore ouvert. Rien ne peut être débité pour le moment."],[/choisir|conseil|prix|combien|cadeau/i,"Touche « Trouver ma Velga » : deux questions et je te montre les pièces. Les prix vont de "+eur(Math.min(...P.map(p=>p.p)))+" à "+eur(Math.max(...P.map(p=>p.p)))+"."]];
const fallback=q=>(help.find(([re])=>re.test(q))||[0,"Je ne peux pas répondre pour le moment. La page Aide couvre la livraison, les retours et les matières."])[1];
const send=async q=>{q=q.trim();if(!q||busy)return;bubble('user',q);keep('user',q);
const done=command(q);if(done){say(done);keep('assistant',done);return}
busy=true;const wait=typing(),since=Date.now();let reply;
try{const stop=new AbortController();setTimeout(()=>stop.abort(),20000);const r=await fetch('/api/chat',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({messages:talk.slice(-8)}),signal:stop.signal});if(r.ok)reply=(await r.json()).reply}catch{}
reply=reply||fallback(q);await new Promise(ok=>setTimeout(ok,Math.max(0,900-(Date.now()-since))));wait.remove();box.querySelector('.as-head').classList.remove('thinking');say(reply);keep('assistant',reply);busy=false};
$('asForm').addEventListener('submit',e=>{e.preventDefault();const i=$('asInput'),q=i.value;if(busy)return;i.value='';send(q)});
$('asChips').addEventListener('click',e=>{if(e.target.tagName==='BUTTON')send(e.target.textContent)});
box.addEventListener('click',e=>{const t=e.target.closest('[data-tab]');if(!t)return;for(const b of box.querySelectorAll('[data-tab]'))b.setAttribute('aria-pressed',b===t);$('asChat').hidden=t.dataset.tab!=='chat';$('asView').hidden=t.dataset.tab!=='view'});
}

// Menu à trois traits et ouverture de secours du compte.
if($('menu')){
$('openMenu').onclick=()=>$('menu').showModal();
$('openAccount').onclick=()=>$('account').showModal();
// replace : le bouton retour du téléphone ne repasse pas par le menu.
$('menu').addEventListener('click',e=>{const a=e.target.closest('a');if(a){e.preventDefault();location.replace(a.href)}});
addEventListener('pageshow',e=>{if(e.persisted)$('menu').close()});
}

// La barre du bas laisse la place au film et à la photo d’accueil.
const go=document.querySelector('.go');
if(go&&'IntersectionObserver'in window){
const seenZones=new Set(),zones=new IntersectionObserver(es=>{es.forEach(e=>e.isIntersecting?seenZones.add(e.target):seenZones.delete(e.target));toggle()},{rootMargin:'-35% 0px 0px 0px'});
function toggle(){go.classList.toggle('away',seenZones.size>0)}
document.querySelectorAll('.hero,.conseil,#cercle').forEach(el=>zones.observe(el));
}

// Fenêtres : animation à la fermeture, et pas d’anneau de focus sur « Fermer » à l’ouverture.
for(const d of document.querySelectorAll('dialog')){
const show=d.showModal,close=d.close;let timer;
d.tabIndex=-1;
let intro;d.showModal=()=>{clearTimeout(timer);d.classList.remove('closing');if(!d.open){d.classList.add('entering');clearTimeout(intro);intro=setTimeout(()=>d.classList.remove('entering'),1100);show.call(d)}if(document.activeElement?.hasAttribute('data-close'))d.focus()};
d.close=()=>{if(!d.open||d.classList.contains('closing'))return;
if(document.documentElement.classList.contains('a11y-still')||matchMedia('(prefers-reduced-motion:reduce)').matches)return close.call(d);
d.classList.add('closing');timer=setTimeout(()=>{d.classList.remove('closing');close.call(d)},280)};
d.addEventListener('cancel',e=>{e.preventDefault();d.close()});
}


// Un article retiré du panier glisse vers la sortie avant de disparaître.
$('lines').addEventListener('click',e=>{const b=e.target.closest('[data-q="-1"]');if(!b||b.dataset.ok||cart[b.dataset.i]?.q!==1||document.documentElement.classList.contains('a11y-still'))return;
e.stopPropagation();const line=b.closest('.line');if(!line||line.classList.contains('leaving'))return;line.classList.add('leaving');setTimeout(()=>{b.dataset.ok='1';b.click()},260)});

const reload=()=>{load();draw()};
addEventListener('pageshow',e=>{if(e.persisted)reload()});
addEventListener('storage',e=>{if(e.key==='velga-cart-2')reload()});


// En-tête : il se resserre quand on descend (deux seuils pour éviter les tremblements).
const head=document.querySelector('header');
if(head){const fit=()=>{if(scrollY>90)head.classList.add('small');else if(scrollY<20)head.classList.remove('small')};addEventListener('scroll',fit,{passive:true});fit()}
// L’onglet de la collection ouverte reste visible sur les petits écrans.
const tab=document.querySelector('.tabs [aria-current]');
if(tab)tab.parentNode.scrollLeft=tab.offsetLeft-(tab.parentNode.clientWidth-tab.offsetWidth)/2;
const menu=$('menu');
if(menu){
// Glisser le menu vers la gauche le ferme.
let from=null;menu.addEventListener('touchstart',e=>{from=[e.touches[0].clientX,e.touches[0].clientY]},{passive:true});
menu.addEventListener('touchend',e=>{if(!from)return;const dx=e.changedTouches[0].clientX-from[0],dy=e.changedTouches[0].clientY-from[1];from=null;if(dx<-60&&Math.abs(dy)<50)menu.close()},{passive:true});
if($('menuQuiz'))$('menuQuiz').onclick=()=>{menu.close();$('quiz').showModal();askCat()};
}
checkReturn();
}
// Le bouton de l'assistante se range quand on descend la page et revient quand on remonte.
{let last=scrollY;addEventListener('scroll',()=>{const y=Math.max(0,scrollY);if(Math.abs(y-last)<8)return;document.getElementById('a11yBtn')?.classList.toggle('tuck',y>last&&y>200);last=y},{passive:true})}
