(() => {
  const box=document.getElementById('unbox');
  const toggle=document.getElementById('toggleBox');
  const inside=document.getElementById('inside');
  const stage=box.parentElement;
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const still=()=>motion.matches||document.documentElement.classList.contains('a11y-still');
  let automatic=true;
  function setOpen(open){
    const text=open?'Refermer l’écrin':'Ouvrir l’écrin';
    box.setAttribute('aria-label',text);
    box.setAttribute('aria-expanded',open);
    toggle.setAttribute('aria-expanded',open);
    toggle.textContent=text;
    inside.hidden=!open;
  }
  for(const button of [box,toggle]){
    button.addEventListener('click',()=>{
      automatic=false;
      setOpen(inside.hidden);
    });
  }
  // Une ouverture au premier passage. La commande manuelle garde toujours la priorité.
  if('IntersectionObserver' in window){
    const observer=new IntersectionObserver(entries=>{
      if(!entries.some(entry=>entry.intersectionRatio>=.65))return;
      observer.disconnect();
      if(automatic&&!still())setOpen(true);
    },{threshold:.65});
    observer.observe(stage);
  }

  // Satin : champ de hauteurs amorti. L'éclairage suit les plis et le passage du doigt.
  const canvas=document.getElementById('satin');
  const ctx=canvas.getContext('2d',{alpha:false});
  if(!ctx)return;
  const w=canvas.width=192,h=canvas.height=156;
  const frame=ctx.createImageData(w,h);
  let current=new Float32Array(w*h),previous=new Float32Array(w*h);
  const base=new Float32Array(w*h);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const u=x/w,v=y/h;
    const curve=u+.64*v+.13*Math.sin(5*v+3*u)+.05*Math.cos(8*u-3*v);
    base[y*w+x]=3*Math.sin(17*curve)+1.4*Math.cos(26*curve+5*v)+.55*Math.cos(42*curve);
  }
  let raf=0,last=0;
  function tick(now){
    raf=0;
    if(still()||document.hidden)return;
    if(now-last<30){raf=requestAnimationFrame(tick);return}
    last=now;
    let energy=0;
    for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
      const i=y*w+x;
      const lap=current[i-1]+current[i+1]+current[i-w]+current[i+w]-4*current[i];
      const velocity=.93*(current[i]-previous[i])+.39*lap-.012*current[i];
      previous[i]=current[i]+velocity;
      energy+=Math.abs(velocity);
      const slope=(base[i+1]-base[i-1]+current[i+1]-current[i-1])*.55+
        (base[i+w]-base[i-w]+current[i+w]-current[i-w])*.22;
      const light=100+52*slope+113/(1+16*(slope-.47)**2);
      const pixel=i*4;
      frame.data[pixel]=light+6;
      frame.data[pixel+1]=light;
      frame.data[pixel+2]=light-6;
      frame.data[pixel+3]=255;
    }
    [current,previous]=[previous,current];
    ctx.putImageData(frame,0,0);
    if(energy>.4)raf=requestAnimationFrame(tick);
  }
  function disturb(u,v){
    if(still())return;
    const px=Math.round(u*w),py=Math.round(v*h);
    for(let y=Math.max(1,py-15);y<=Math.min(h-2,py+15);y++)
      for(let x=Math.max(1,px-15);x<=Math.min(w-2,px+15);x++){
        const d=((x-px)**2+(y-py)**2)/225;
        if(d<1)current[y*w+x]=Math.min(10,current[y*w+x]+1.6*(1-d)**2);
      }
    if(!raf)raf=requestAnimationFrame(tick);
  }
  function move(e){
    const rect=stage.getBoundingClientRect();
    disturb((e.clientX-rect.left)/rect.width,(e.clientY-rect.top)/rect.height);
  }
  for(const event of ['pointermove','pointerdown'])stage.addEventListener(event,move,{passive:true});
  if('IntersectionObserver' in window){
    new IntersectionObserver(([entry])=>{
      if(entry.isIntersecting)disturb(.15,.55);
      else{cancelAnimationFrame(raf);raf=0}
    }).observe(stage);
  }else disturb(.15,.55);
})();

(() => {
  const film=document.getElementById('film');
  const pause=document.getElementById('pauseFilm');
  const hero=film.closest('.hero');
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const still=()=>motion.matches||document.documentElement.matches('.a11y-still,.a11y-contrast');
  let visible=true,manualPause=false;
  const icon=()=>{
    pause.setAttribute('aria-label',film.paused?'Lire la vidéo':'Mettre la vidéo en pause');
    pause.querySelector('path').setAttribute('d',film.paused?'M6 3l14 9L6 21Z':'M6 4h4v16H6zM14 4h4v16h-4z');
  };
  function refresh(){
    pause.hidden=still()||!!film.error;
    if(still()||!visible||document.hidden||manualPause||film.error){film.pause();return}
    if(!film.hasAttribute('src')){
      film.muted=true;
      film.src=film.dataset.src;
    }
    film.play().catch(icon);
  }
  film.onpause=film.onplaying=icon;
  film.onerror=()=>{pause.hidden=true};
  pause.onclick=()=>{manualPause=!film.paused;refresh()};
  motion.addEventListener('change',refresh);
  document.addEventListener('visibilitychange',refresh);
  new MutationObserver(refresh).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
  if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;refresh()
  }).observe(hero);
  const measure=()=>{
    const chrome=document.querySelector('.strip').offsetHeight+document.querySelector('header').offsetHeight;
    hero.style.setProperty('--chrome',chrome+'px');
  };
  measure(); document.fonts.ready.then(measure); window.addEventListener('resize',measure);
  icon();refresh();
  document.getElementById('debutConseil').onclick=()=>document.getElementById('goQuiz').click();
  document.getElementById('discover').onclick=event=>{
    if(still()||event.button||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
    const url=event.currentTarget.href;
    event.preventDefault();
    document.body.classList.add('visite');
    setTimeout(()=>location.assign(url),290);
  };
  window.addEventListener('pageshow',()=>{document.body.classList.remove('visite');refresh()});
})();
