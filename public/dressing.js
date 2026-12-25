// Les prix et les tailles autorisées viennent toujours du catalogue.
function mountDressing({products,colors,eur,addAll}){
  const el=id=>document.getElementById(id);
  const key='velga-dressing-1', max=5;
  const product=id=>products.find(p=>p.id===id);
  const piece=(id,c)=>({id,c,s:''});
  const say=message=>{el('lookStatus').textContent=message};
  const looks=el('looks');
  let pieces=[piece('ensemble','bordeaux'),piece('tanga','noir')];
  let checking=false;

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

  function row({id,c,s},i){
    const p=product(id);
    return `<section class="garment" data-slot="${i}" aria-label="Pièce ${i+1} · ${p.n}">
      <div class="sample" aria-hidden="true"><img src="img/${c}.jpg" alt=""><i>V</i></div>
      <div class="options">
        <div class="lineTitle">
          <label for="ref-${i}">Pièce ${i+1} · ${eur(p.p)}</label>
          ${pieces.length>1?`<button data-remove aria-label="Retirer la pièce ${i+1} · ${p.n}">Retirer</button>`:''}
        </div>
        <select id="ref-${i}">${products.map(item=>`<option value="${item.id}" ${item.id===id?'selected':''}>${item.n} · ${eur(item.p)}</option>`).join('')}</select>
        <p class="description">${p.d}</p>
        <fieldset><legend>Couleur · <span class="colourName">${colors[c][0]}</span></legend>
          <div class="variants">${Object.entries(colors).map(([k,[name]])=>`<button data-shade="${k}" aria-label="${name}" aria-pressed="${k===c}"><img src="img/${k}.jpg" alt=""></button>`).join('')}</div>
        </fieldset>
        <fieldset class="measure"><legend>Taille <span></span></legend>
          <div class="variants">${p.s.map(v=>`<button data-fit="${v}" aria-pressed="${v===s}">${v}</button>`).join('')}</div>
        </fieldset>
      </div>
    </section>`;
  }
  function update(){
    const left=pieces.filter(x=>!x.s).length;
    if(!left)checking=false;
    pieces.forEach(({s},i)=>{
      const group=looks.children[i].querySelector('.measure');
      group.classList.toggle('missing',checking&&!s);
      group.querySelector('legend span').textContent=s?'· '+s:'· à choisir';
    });
    el('another').hidden=pieces.length>=max;
    el('lookTotal').textContent=eur(pieces.reduce((t,line)=>t+product(line.id).p,0));
    el('sizeProgress').textContent=left===0?'Toutes les tailles sont choisies.':
      left===1?'Il reste une taille à choisir.':`Il reste ${left} tailles à choisir.`;
    el('lookCart').textContent=left?(left===1?'Choisir la taille manquante':'Choisir les tailles'):
      (pieces.length===1?'Ajouter au panier':`Ajouter les ${pieces.length} pièces au panier`);
  }
  function render(focusIndex){
    looks.innerHTML=pieces.map(row).join('');
    update();
    if(focusIndex!==undefined)el('ref-'+focusIndex).focus();
  }
  el('another').onclick=()=>{
    if(pieces.length>=max)return;
    const unused=products.find(p=>!pieces.some(x=>x.id===p.id));
    pieces.push(piece((unused||products[0]).id,pieces.at(-1).c));
    say('');
    render(pieces.length-1);
  };
  looks.onchange=e=>{
    if(!e.target.matches('select'))return;
    const slot=e.target.closest('[data-slot]');
    const i=Number(slot.dataset.slot);
    if(e.target.value===pieces[i].id)return;
    pieces[i]=piece(e.target.value,pieces[i].c);
    // La liste reste en place : la recréer puis la réactiver la faisait se rouvrir sur iPhone.
    const next=document.createElement('template');
    next.innerHTML=row(pieces[i],i);
    for(const part of ['.lineTitle','.description','.measure'])slot.querySelector(part).replaceWith(next.content.querySelector(part));
    slot.setAttribute('aria-label',next.content.firstElementChild.getAttribute('aria-label'));
    say('');
    update();
  };
  looks.onclick=e=>{
    const button=e.target.closest('button');
    if(!button)return;
    const slot=button.closest('[data-slot]');
    const i=Number(slot.dataset.slot);
    const {shade,fit}=button.dataset;
    say('');
    if(button.hasAttribute('data-remove')&&pieces.length>1){
      pieces.splice(i,1);
      render(Math.min(i,pieces.length-1));
      return;
    }
    // Ne pas reconstruire les contrôles sous le doigt lors d’un choix.
    if(shade){
      pieces[i].c=shade;
      slot.querySelector('.sample img').src='img/'+shade+'.jpg';
      slot.querySelector('.colourName').textContent=colors[shade][0];
    }else if(fit)pieces[i].s=fit;
    for(const choice of button.parentElement.children)choice.setAttribute('aria-pressed',choice===button);
    update();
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
      checking=true;
      say('Choisis la taille de la pièce '+(missing+1)+' · '+product(pieces[missing].id).n+'.');
      update();
      const group=looks.children[missing].querySelector('.measure');
      group.querySelector('button').focus({preventScroll:true});
      group.scrollIntoView({block:'center'});
      return;
    }
    say(addAll(pieces)||'Composition ajoutée au panier.');
  };
  render();
}
