// Les favoris gardent la dernière couleur choisie pour chaque pièce sur cet appareil.
function mountHearts({products,colors,eur,art}){
  const root=document.getElementById('coeurs');
  if(!root||!products.length)return;
  const key='velga-favoris-1';
  const picks=[
    ['ensemble','bordeaux'],['nuisette','rose'],['body','noir'],['tanga','rouge'],
    ['culotte','rose'],['jarretelles','bordeaux'],['lot3','noir']
  ];
  const pieces=picks.map(([id])=>products.find(p=>p.id===id)).filter(Boolean);
  const heart='<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M12 20.7 3.8 12C-2 5.3 7 0 12 6.7 17 0 26 5.3 20.2 12Z"/></svg>';
  const arrow='<svg viewBox="0 0 28 18" width="26" height="18" stroke="currentColor" fill="none" aria-hidden="true"><path d="M1 9h25m-8-7 8 7-8 7"/></svg>';
  root.innerHTML=`
    <h2>Les coups de <i>cœur</i></h2>
    <div class="vc-filters" role="group" aria-label="Afficher les pièces">
      <button data-list="all" aria-pressed="true">La sélection</button>
      <button data-list="saved" aria-pressed="false">Mes favoris (<span>0</span>)</button>
    </div>
    <p class="vc-alert" role="status"></p>
    <p class="vc-empty" hidden>Touche le cœur d’une pièce pour la retrouver ici.</p>
    <div class="vc-rail" role="group" aria-label="Pièces de lingerie" aria-roledescription="carrousel" tabindex="0">
      ${pieces.map(p=>`<article aria-label="${p.n}">
        <div class="vc-art" aria-hidden="true"></div>
        <button class="vc-save" aria-label="Ajouter aux favoris · ${p.n}" aria-pressed="false">${heart}</button>
        <div class="vc-info"><h3>${p.n}</h3><span>${eur(p.p)}</span></div>
        <div class="vc-palette" role="group" aria-label="Couleur pour ${p.n}">
          ${Object.entries(colors).map(([k,[name,value]])=>`<button data-tint="${k}" aria-label="${name}" style="--vc-tone:${value}"></button>`).join('')}
          <span></span>
        </div>
        <button class="vc-preview" data-p="${p.id}">Aperçu rapide<span class="sr"> · ${p.n}</span></button>
      </article>`).join('')}
    </div>
    <div class="vc-controls">
      <button aria-label="Pièce précédente">${arrow}</button>
      <div aria-hidden="true"><span></span></div>
      <button aria-label="Pièce suivante">${arrow}</button>
    </div>`;
  const find=s=>root.querySelector(s);
  const rail=find('.vc-rail'),cards=[...rail.children],controls=find('.vc-controls');
  const [prev,next]=controls.querySelectorAll('button'),marker=controls.querySelector('span');
  const all=find('[data-list="all"]'),saved=find('[data-list="saved"]'),alert=find('.vc-alert');
  const favorites=new Map();
  let filtered=false;

  function progress(){
    const max=rail.scrollWidth-rail.clientWidth;
    controls.hidden=max<2;
    if(controls.hidden)return;
    const pos=Math.max(0,Math.min(max,rail.scrollLeft));
    prev.disabled=pos<1;
    next.disabled=max-pos<1;
    marker.style.width=100*rail.clientWidth/rail.scrollWidth+'%';
    marker.style.left=100*pos/rail.scrollWidth+'%';
  }
  function move(direction){
    const cards=rail.querySelectorAll('article:not([hidden])');
    if(cards.length<2)return;
    const step=cards[1].offsetLeft-cards[0].offsetLeft;
    const atEnd=rail.scrollWidth-rail.clientWidth-rail.scrollLeft<1;
    // Sur mobile la dernière carte ne peut pas toujours s’aligner sur le bord gauche.
    const index=atEnd?Math.ceil(rail.scrollLeft/step):Math.round(rail.scrollLeft/step);
    rail.scrollTo({left:step*(index+direction)});
  }
  prev.onclick=()=>move(-1);
  next.onclick=()=>move(1);
  rail.onkeydown=e=>{
    if(e.target!==rail||!['ArrowLeft','ArrowRight'].includes(e.key))return;
    e.preventDefault();
    move(e.key==='ArrowRight'?1:-1);
  };
  rail.addEventListener('scroll',progress,{passive:true});
  if('ResizeObserver'in window)new ResizeObserver(progress).observe(rail);
  else window.addEventListener('resize',progress);

  function show(){
    saved.querySelector('span').textContent=favorites.size;
    all.setAttribute('aria-pressed',!filtered);
    saved.setAttribute('aria-pressed',filtered);
    cards.forEach((card,i)=>{
      const p=pieces[i],liked=favorites.has(p.id);
      card.hidden=filtered&&!liked;
      const button=card.querySelector('.vc-save');
      button.setAttribute('aria-pressed',liked);
      button.setAttribute('aria-label',(liked?'Retirer des favoris · ':'Ajouter aux favoris · ')+p.n);
    });
    rail.hidden=filtered&&!favorites.size;
    find('.vc-empty').hidden=!rail.hidden;
    progress();
  }
  function filter(enabled){
    filtered=enabled;
    show();
    rail.scrollLeft=0;
    progress();
  }
  all.onclick=()=>filter(false);
  saved.onclick=()=>filter(true);
  function paint(card,p,color){
    card.querySelector('.vc-art').innerHTML=art(p,color);
    card.querySelector('.vc-preview').dataset.previewColor=color;
    card.querySelector('.vc-palette span').textContent=colors[color][0];
    for(const b of card.querySelectorAll('[data-tint]'))b.setAttribute('aria-pressed',b.dataset.tint===color);
  }
  function restore(){
    let data;
    try{data=JSON.parse(localStorage.getItem(key))}catch{return}
    favorites.clear();
    cards.forEach((card,i)=>{
      const p=pieces[i],color=data?.[p.id];
      if(typeof color==='string'&&Object.hasOwn(colors,color)){
        favorites.set(p.id,color);
        paint(card,p,color);
      }
    });
    show();
  }
  function persist(){
    try{
      localStorage.setItem(key,JSON.stringify(Object.fromEntries(favorites)));
      alert.textContent='';
    }catch{alert.textContent='Enregistrement indisponible sur cet appareil. Tes favoris restent visibles sur cette page.'}
  }
  cards.forEach((card,i)=>{
    const p=pieces[i],preview=card.querySelector('.vc-preview');
    paint(card,p,picks.find(([id])=>id===p.id)[1]);
    card.querySelector('.vc-save').onclick=()=>{
      if(favorites.has(p.id))favorites.delete(p.id);
      else favorites.set(p.id,preview.dataset.previewColor);
      persist();
      show();
      if(card.hidden){
        const adjacent=cards.slice(i+1).find(c=>!c.hidden)||cards.slice(0,i).reverse().find(c=>!c.hidden);
        (adjacent?.querySelector('.vc-save')||all).focus({preventScroll:true});
      }
    };
    for(const button of card.querySelectorAll('[data-tint]')){
      button.onclick=()=>{
        paint(card,p,button.dataset.tint);
        if(favorites.has(p.id)){
          favorites.set(p.id,button.dataset.tint);
          persist();
        }
      };
    }
  });
  show();
  restore();
  window.addEventListener('storage',e=>{if(e.key===key||e.key===null)restore()});
  window.addEventListener('pageshow',e=>{if(e.persisted)restore()});
}
