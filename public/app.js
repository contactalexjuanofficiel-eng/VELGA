{
const $=i=>document.getElementById(i),eur=n=>n.toLocaleString('fr-FR',{style:'currency',currency:'EUR'});
const C={rose:['Rose poudré','#f58fb4'],rouge:['Rouge','#d81e4a'],noir:['Noir','#2a1420'],bordeaux:['Bordeaux','#8a1844']};
const G={culottes:'Les Douces',ensembles:'Les Accordées',nuit:'Les Nocturnes',sexy:'Les Interdites'};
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
{id:'jarretelles',bow:[150,101],g:'sexy',n:'Ensemble porte-jarretelles',p:49,d:"Soutien-gorge, porte-jarretelles et string assortis.",s:bra,lace:1,f:[cups,'M84 150Q150 164 216 150L220 184Q150 198 80 184Z','M112 204Q150 214 188 204L158 238Q150 244 142 238Z'],l:'M56 66L70 24M244 66L230 24M94 185L84 268M122 190L118 268M178 190L182 268M206 185L216 268'}];
const bow=(x,y)=>`<g transform="translate(${x} ${y})" fill="#fff" stroke="#d6346f" stroke-width="2" stroke-linejoin="round"><path d="M0 0C-8-14-24-12-22 0C-24 12-8 14 0 0C8-14 24-12 22 0C24 12 8 14 0 0"/><path fill="none" d="M-2 3l-8 18M2 3l8 18"/><circle r="4.5"/></g>`;
const shapes=(p,c)=>{let g=p.f.map(d=>`<path d="${d}" fill="${C[c][1]}" stroke="#b8386a" stroke-opacity=".45" stroke-width="2"/>${p.lace?`<path d="${d}" fill="url(#lace)"/>`:''}<path d="${d}" fill="url(#sheen)" opacity=".45"/>`).join('')+`<path d="${p.l}" fill="none" stroke="${C[c][1]}" stroke-width="3" stroke-linecap="round"/>`;
if(!p.three)g+=bow(...(p.bow||[150,110]));
return p.three?[[-8,-26],[78,48],[-8,118]].map(([x,y])=>`<g transform="translate(${x} ${y}) scale(.75)">${g}</g>`).join(''):g};
const art=(p,c,cls='')=>`<svg class="${cls}" viewBox="0 0 300 300" role="img" aria-label="${p.n}, couleur ${C[c][0]}">${shapes(p,c)}</svg>`;
const pageCat=document.body.dataset.cat;const asked=new URLSearchParams(location.search).get('couleur');
let color=Object.hasOwn(C,asked)?asked:'noir',cat=pageCat||'',cart=[],cur,size;
try{const c=JSON.parse(localStorage.getItem('velga-cart-2'));if(Array.isArray(c))cart=c.filter(x=>P.some(p=>p.id===x.id&&p.s.includes(x.s))&&Object.hasOwn(C,x.c)&&Number.isInteger(x.q)&&x.q>0&&x.q<=10)}catch{}
const pick=()=>Object.keys(C).map(k=>`<button data-c="${k}" aria-pressed="${k===color}"><i style="background:${C[k][1]}"></i>${C[k][0]}</button>`).join('');
const shop=()=>{if($('grid'))$('grid').innerHTML=P.filter(p=>!cat||p.g===cat).map(p=>`<button class="card" data-p="${p.id}">${art(p,color)}<small>${G[p.g]}</small><h3>${p.n}</h3><b>${eur(p.p)}</b></button>`).join('')};
const sheet=()=>{$('prod').innerHTML=`<div class="sheet">${art(cur,color,'shot')}<div><h2>${cur.n}</h2><span class="price">${eur(cur.p)}</span><p>${cur.d}</p><div class="pick" role="group" aria-label="Couleur">${pick()}</div><div class="sizes" role="group" aria-label="Taille">${cur.s.map(s=>`<button data-s="${s}" aria-pressed="${s===size}">${s}</button>`).join('')}</div><p id="sizeHint" role="status">Les mesures de chaque taille seront indiquées avant l'ouverture.</p><button class="main add" data-add>Ajouter au panier</button><button data-close>Fermer</button></div></div>`};
const draw=()=>{try{localStorage.setItem('velga-cart-2',JSON.stringify(cart))}catch{}
const g=x=>P.find(p=>p.id===x.id);$('count').textContent=cart.reduce((a,x)=>a+x.q,0);$('total').textContent=eur(cart.reduce((a,x)=>a+x.q*g(x).p,0));$('pay').disabled=!cart.length;$('pay').style.opacity=cart.length?1:.45;$('msg').hidden=true;
$('lines').innerHTML=cart.map((x,i)=>`<div class="line">${art(g(x),x.c)}<div><b>${g(x).n}</b><br>${C[x.c][0]}, ${x.s}<div class="row"><span class="qty"><button data-q="-1" data-i="${i}" aria-label="Retirer un article : ${g(x).n}">−</button>${x.q}<button data-q="1" data-i="${i}" aria-label="Ajouter un article : ${g(x).n}">+</button></span><span>${eur(x.q*g(x).p)}</span></div></div></div>`).join('')||'<p>Votre panier est vide. Choisissez une pièce dans la boutique.</p>'};
document.addEventListener('click',e=>{const b=e.target.closest('button');
if(e.target.tagName==='DIALOG')return e.target.close();if(!b)return;const d=b.dataset;
if(d.c){color=d.c;sheet();$('prod').querySelector(`[data-c=${color}]`).focus()}
else if(d.p){cur=P.find(p=>p.id===d.p);size=cur.s.length===1?cur.s[0]:'';sheet();$('prod').showModal()}
else if(d.s){size=d.s;sheet();$('prod').querySelector('.sizes [aria-pressed=true]').focus()}
else if('add'in d){if(!size){$('sizeHint').textContent='Choisis ta taille.';$('prod').querySelector('.sizes button').focus();return}const x=cart.find(x=>x.id===cur.id&&x.c===color&&x.s===size);x?x.q=Math.min(10,x.q+1):cart.push({id:cur.id,c:color,s:size,q:1});draw();$('prod').close();$('cart').showModal()}
else if(d.q){const x=cart[d.i];x.q=Math.min(10,x.q+ +d.q);if(x.q<1)cart.splice(d.i,1);draw();($('lines').querySelector(`[data-i="${d.i}"][data-q="${d.q}"]`)||$('cart').querySelector('[data-close]')).focus()}
else if('close'in d)b.closest('dialog').close();
else if(b.id==='openCart')$('cart').showModal();
else if(b.id==='pay')pay()});
const closed="Le paiement n'est pas encore ouvert. Rien n'a été débité et aucune commande n'a été passée.";
const pay=async()=>{const say=t=>{$('msg').textContent=t;$('msg').hidden=false};$('pay').disabled=true;
try{const r=await fetch('/api/checkout',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({items:cart.map(x=>({id:x.id,color:x.c,size:x.s,quantity:x.q}))})});
const j=await r.json();if(!r.ok||!j.url)return say(j.error||closed);location.assign(j.url)}
catch{say(closed)}finally{$('pay').disabled=!cart.length}};
addEventListener('pageshow',()=>{$('pay').disabled=!cart.length});
shop();draw();
const openHash=()=>{const t=location.hash&&$(location.hash.slice(1));if(t&&t.tagName==='DETAILS')t.open=true};addEventListener('hashchange',openHash);openHash();
let pushed=false;history.scrollRestoration='manual';
const sync=()=>{const open=!!document.querySelector('dialog[open]');if(open&&!pushed){history.pushState({velga:1},'');pushed=true}else if(!open&&pushed){pushed=false;history.back()}};
new MutationObserver(sync).observe(document.body,{subtree:true,attributes:true,attributeFilter:['open']});
addEventListener('popstate',()=>{if(pushed){pushed=false;document.querySelectorAll('dialog[open]').forEach(x=>x.close())}});
// mini quiz : envie, puis couleur
const quizPage=(title,sub,choices)=>{$('quiz').innerHTML=`<div><div class="row"><button data-quiz="skip">Tout voir</button><button data-close>Fermer</button></div><p>${sub}</p><h2>${title}</h2>${choices}</div>`;$('quiz').querySelector('.choice').focus()};
const pages={'':'boutique',culottes:'culottes',ensembles:'ensembles',nuit:'nuit',sexy:'tres-sexy'};
const toShop=(g,c)=>{location.replace(pages[g]+'.html'+(c?'?couleur='+c:''))};
let wanted='';
const askCat=()=>quizPage("Ce soir, tu te sens plutôt…","Deux questions pour trouver ta pièce.",[['culottes','Douce','Envie de confort','culotte'],['ensembles','Coordonnée','Tout assorti','ensemble'],['nuit','Rêveuse','Pour la nuit','nuisette'],['sexy','Audacieuse','Envie d\'oser','body'],['','Curieuse','Montre-moi tout','lot3']].map(([g,n,d,id])=>`<button class="choice" data-quiz="cat" data-v="${g}"><span>${n}<small>${d}</small></span>${art(P.find(p=>p.id===id),'rose')}</button>`).join(''));
const askColor=()=>quizPage('Et ta couleur ?','Encore une.',Object.entries(C).map(([k,[n,h]])=>`<button class="choice" data-quiz="color" data-v="${k}">${n}<i style="background:${h}"></i></button>`).join(''));
$('goQuiz').onclick=()=>{$('quiz').showModal();askCat()};
$('quiz').addEventListener('click',e=>{const b=e.target.closest('[data-quiz]');if(!b)return;const {quiz,v}=b.dataset;
if(quiz==='color')toShop(wanted,v);else if(quiz==='cat'&&v){wanted=v;askColor()}else toShop('')});
// réglages d'accessibilité, mémorisés sur l'appareil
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
const put=(id,html)=>{if($(id))$(id).innerHTML=html};
put('herop',shapes(P[6],'rose'));
put('tiles',[['culottes','culotte','rose','culottes','Culottes'],['ensembles','ensemble','rouge','ensembles','Ensembles'],['nuit','nuisette','bordeaux','nuit','Nuit'],['sexy','body','noir','tres-sexy','Très sexy']].map(([g,id,c,page,n])=>`<a class="chapter" href="${page}.html"><span class="arch">${art(P.find(p=>p.id===id),c)}</span><div><em>${G[g]}</em><span>${n}</span></div></a>`).join(''));
put('lot',shapes(P[1],'rouge'));
}
addEventListener('pageshow',e=>{if(e.persisted)$('quiz').close()});
