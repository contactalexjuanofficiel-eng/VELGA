// Seul le choix des références, teintes et tailles est conservé. Les prix viennent du catalogue.
function mountDressing({products,colors,eur,addAll}){
  const el=id=>document.getElementById(id);
  const key='velga-dressing-1', max=5;
  const product=id=>products.find(p=>p.id===id);
  const piece=(id,c)=>({id,c,s:''});
  const say=message=>{el('lookStatus').textContent=message};
  let pieces=[piece('ensemble','bordeaux'),piece('tanga','noir')], current=0;

  try{
    const saved=JSON.parse(localStorage.getItem(key));
    if(Array.isArray(saved)&&saved.length&&saved.length<=max&&saved.every(x=>
      product(x?.id)&&typeof x.c==='string'&&Object.hasOwn(colors,x.c)&&
      (x.s===''||product(x.id).s.includes(x.s)))){
      pieces=saved.map(({id,c,s})=>({id,c,s}));
      el('forgetLook').hidden=false;
      say('Ta composition enregistrée a été retrouvée.');
    }
  }catch{/* La personnalisation reste disponible sans stockage local. */}

  function preview(){
    el('looks').innerHTML=pieces.map(({id,c,s},i)=>`
      <button class="fabric" data-slot="${i}" aria-pressed="${current===i}">
        <span class="sample"><img src="img/${c}.jpg" alt=""><i>V</i></span>
        <span>${product(id).n}</span>
        <small>${colors[c][0]} · ${s||'Choisir la taille'}</small>
      </button>`).join('');
    el('lookTotal').textContent=eur(pieces.reduce((t,line)=>t+product(line.id).p,0));
    el('another').hidden=pieces.length>=max;
  }
  function edit(){
    preview();
    const {id,c,s}=pieces[current], p=product(id);
    el('fittings').innerHTML=`
      <div class="row"><label for="reference">Pièce ${current+1} sur ${pieces.length}</label>
      ${pieces.length>1?'<button id="removeLook">Retirer cette pièce</button>':''}</div>
      <select id="reference">${products.map(item=>`<option value="${item.id}" ${item.id===id?'selected':''}>${item.n} · ${eur(item.p)}</option>`).join('')}</select>
      <p>${p.d}</p>
      <fieldset><legend>Couleur · ${colors[c][0]}</legend>
        ${Object.entries(colors).map(([k,[name]])=>`<button data-shade="${k}" aria-label="${name}" aria-pressed="${k===c}"><img src="img/${k}.jpg" alt=""></button>`).join('')}
      </fieldset>
      <fieldset><legend>Taille</legend>
        ${p.s.map(v=>`<button data-fit="${v}" aria-pressed="${v===s}">${v}</button>`).join('')}
      </fieldset>`;
  }
  function refresh(focus){
    say('');
    edit();
    document.querySelector(focus).focus();
  }
  el('looks').onclick=e=>{
    const slot=e.target.closest('[data-slot]');
    if(!slot)return;
    current=Number(slot.dataset.slot);
    refresh('#reference');
  };
  el('another').onclick=()=>{
    if(pieces.length>=max)return;
    const unused=products.find(p=>!pieces.some(x=>x.id===p.id));
    pieces.push(piece((unused||products[0]).id,pieces[current].c));
    current=pieces.length-1;
    refresh('#reference');
  };
  el('fittings').onchange=e=>{
    if(e.target.id!=='reference')return;
    pieces[current]=piece(e.target.value,pieces[current].c);
    refresh('#reference');
  };
  el('fittings').onclick=e=>{
    const button=e.target.closest('button');
    if(!button)return;
    const {shade,fit}=button.dataset;
    if(shade){
      pieces[current].c=shade;
      refresh('[data-shade][aria-pressed=true]');
    }else if(fit){
      pieces[current].s=fit;
      refresh('[data-fit][aria-pressed=true]');
    }else if(button.id==='removeLook'&&pieces.length>1){
      pieces.splice(current,1);
      current=Math.min(current,pieces.length-1);
      refresh('#reference');
    }
  };
  el('keepLook').onclick=()=>{
    try{
      localStorage.setItem(key,JSON.stringify(pieces));
      el('forgetLook').hidden=false;
      say('Composition enregistrée sur cet appareil.');
    }catch{say("L’enregistrement est indisponible sur cet appareil.")}
  };
  el('forgetLook').onclick=()=>{
    try{
      localStorage.removeItem(key);
      el('forgetLook').hidden=true;
      el('keepLook').focus();
      say('Sauvegarde effacée. Ta composition reste visible sur cette page.');
    }catch{say("Impossible d’effacer la sauvegarde sur cet appareil.")}
  };
  el('lookCart').onclick=()=>{
    const missing=pieces.findIndex(x=>!x.s);
    if(missing>=0){
      current=missing;
      refresh('[data-fit]');
      say('Choisis une taille pour la pièce '+(current+1)+' · '+product(pieces[current].id).n+'.');
      return;
    }
    say(addAll(pieces)||'Composition ajoutée au panier.');
  };
  edit();
}
