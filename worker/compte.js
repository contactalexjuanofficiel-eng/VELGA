import { collection } from '../public/fleur-data.js';

export function json(data, status=200, cookie) {
  const headers = {'Cache-Control':'private, no-store'};
  if(cookie) headers['Set-Cookie']=cookie;
  return Response.json(data,{status,headers});
}
export const cookie = (key,value,age) =>
  `__Host-velga-${key}=${value}; Max-Age=${age}; Path=/; Secure; HttpOnly; SameSite=Lax`;
export function getCookie(req,key){
  const prefix='__Host-velga-'+key+'=';
  return req.headers.get('cookie')?.split(';').map(s=>s.trim()).find(s=>s.startsWith(prefix))?.slice(prefix.length)||'';
}
const expired = ()=>cookie('session','',0);
const validToken = token=>typeof token==='string' && token.length<3700 && /^[\w-]+\.[\w-]+\.[\w-]+$/.test(token);
function filterIds(ids) {
  return collection.filter(p=>Array.isArray(ids)&&ids.includes(p.id)).map(p=>p.id);
}
function profile(user){
  return {email:user.email, favorites:filterIds(user.user_metadata?.velga_favorites)};
}
function enabled(env){
  return env.AUTH_OTP_ENABLED==='true' && !!env.AUTH_LIMIT?.limit &&
    /^https:\/\/[a-z0-9]+\.supabase\.co$/.test(env.SUPABASE_URL||'') &&
    /^sb_publishable_[a-zA-Z0-9_-]+$/.test(env.SUPABASE_PUBLISHABLE_KEY||'');
}
async function auth(env,path,method,payload,token){
  const headers={'Content-Type':'application/json', apikey:env.SUPABASE_PUBLISHABLE_KEY};
  if(token)headers.Authorization='Bearer '+token;
  const res=await fetch(env.SUPABASE_URL+'/auth/v1/'+path,{
    method,headers,body:payload?JSON.stringify(payload):undefined,
    redirect:'error',signal:AbortSignal.timeout(10000)
  });
  const result=await res.json().catch(()=>null);
  return {ok:res.ok,status:res.status,result};
}
export async function account(req,env){
  const active=enabled(env);
  const token=getCookie(req,'session');
  const loggedOut={enabled:active, user:null};
  const unavailable=()=>json({error:'Connexion indisponible pour le moment.'},503);
  const limit=()=>json({error:'Trop de tentatives. Attends quelques instants avant de réessayer.'},429);
  try{
    if(req.method==='GET'){
      if(!active||!validToken(token))return json(loggedOut);
      const {status,result,ok}=await auth(env,'user','GET',null,token);
      if([401,403].includes(status))return json(loggedOut,200,expired());
      if(!ok||!result?.email||!result.email_confirmed_at)return unavailable();
      return json({enabled:true,user:profile(result)});
    }
    if(req.method!=='POST')return json({error:'Méthode refusée.'},405);
    if(req.headers.get('origin')!==new URL(req.url).origin)return json({error:'Origine refusée.'},403);
    if(!/^application\/json(?:;|$)/i.test(req.headers.get('content-type')||''))return json({error:'Format invalide.'},415);
    if(Number(req.headers.get('content-length'))>4096)return json({error:'Requête trop longue.'},413);
    const data=await req.json().catch(()=>null);
    const action=data?.action;
    if(action==='logout'){
      if(active&&validToken(token))await auth(env,'logout?scope=local','POST',null,token).catch(()=>{});
      return json(loggedOut,200,expired());
    }
    if(!active)return unavailable();
    const ip=req.headers.get('cf-connecting-ip')||'unknown';
    if(!(await env.AUTH_LIMIT.limit({key:ip})).success)return limit();
    if(action==='favorites'){
      if(!validToken(token))return json({error:'Reconnecte-toi pour enregistrer tes favoris.'},401);
      const ids=filterIds(data.favorites);
      if(!Array.isArray(data.favorites)||ids.length!==data.favorites.length)return json({error:'Sélection invalide.'},400);
      const saved=await auth(env,'user','PUT',{data:{velga_favorites:ids}},token);
      if([401,403].includes(saved.status))return json({error:'Ta session a expiré. Reconnecte-toi.'},401,expired());
      if(!saved.ok||!saved.result?.email)return unavailable();
      return json({enabled:true,user:profile(saved.result)});
    }
    const email=typeof data?.email==='string'?data.email.trim().toLowerCase():'';
    if(!email||email.length>254||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return json({error:'Vérifie ton adresse e-mail.'},400);
    if(action==='send'){
      const sent=await auth(env,'otp','POST',{email,create_user:true});
      if(sent.status===429)return limit();
      return sent.ok?json({sent:true}):unavailable();
    }
    if(action!=='verify'||typeof data.code!=='string'||!/^\d{6,10}$/.test(data.code))
      return json({error:'Vérifie le code reçu.'},400);
    const checked=await auth(env,'verify','POST',{type:'email',email,token:data.code});
    if(checked.status===429)return limit();
    if(!checked.ok)return checked.status>=500?unavailable():json({error:'Code invalide ou expiré.'},400);
    const s=checked.result;
    if(!validToken(s?.access_token)||!Number.isInteger(s.expires_in)||s.expires_in<=0||
       !s.user?.email_confirmed_at||s.user.email?.toLowerCase()!==email)return unavailable();
    return json({enabled:true,user:profile(s.user)},200,cookie('session',s.access_token,Math.min(3600,s.expires_in)));
  }catch{return unavailable()}
}
