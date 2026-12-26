import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../worker/index.js';

const env={AUTH_OTP_ENABLED:'true',SUPABASE_URL:'https://test.supabase.co',SUPABASE_PUBLISHABLE_KEY:'sb_publishable_fake',AUTH_LIMIT:{limit:async()=>({success:true})}};
const site='https://shop.test';
const token='xxx.yyy.zzz', cookie='__Host-velga-session='+token;
const email='client@example.org';
const user={email,email_confirmed_at:'2026-01-01',user_metadata:{velga_favorites:['pivoine','xxx','pivoine']}};
const call=(data,session='',settings=env,origin=site)=>worker.fetch(new Request(site+'/api/compte',{
  method:data?'POST':'GET',headers:{origin,cookie:session,'content-type':'application/json'},body:JSON.stringify(data)
}),settings);

test('compte fermé sans configuration et protection des formulaires',async t=>{
  t.mock.method(globalThis,'fetch',async()=>assert.fail());
  assert.deepEqual(await (await call(undefined,'',{})).json(),{enabled:false,user:null});
  assert.equal((await call({action:'send',email},'',{})).status,503);
  assert.equal((await call({action:'send',email},'',env,'https://other.test')).status,403);
  assert.equal((await call({action:'send',email:'erreur'})).status,400);
  assert.equal((await call({action:'verify',email,code:'123'})).status,400);
  assert.equal((await call({action:'favorites',favorites:[]})).status,401);
  assert.equal((await call({action:'favorites',favorites:['incorrect']},cookie)).status,400);
  assert.equal((await call({action:'send',email},'',{...env,AUTH_LIMIT:{limit:async()=>({success:false})}})).status,429);
});

test('code par e-mail, cookie protégé et aucune clé dans la réponse',async t=>{
  t.mock.method(globalThis,'fetch',async(url,init)=>{
    assert.equal(init.headers.apikey,env.SUPABASE_PUBLISHABLE_KEY);
    if(url.endsWith('/otp')){
      assert.deepEqual(JSON.parse(init.body),{email,create_user:true});
      return Response.json({});
    }
    assert.equal(url,env.SUPABASE_URL+'/auth/v1/verify');
    assert.deepEqual(JSON.parse(init.body),{type:'email',email,token:'012345'});
    return Response.json({user,access_token:token,refresh_token:'private',expires_in:7200});
  });
  assert.deepEqual(await (await call({action:'send',email})).json(),{sent:true});
  const res=await call({action:'verify',email,code:'012345'});
  assert.match(res.headers.get('set-cookie'),/Max-Age=3600; Path=\/; Secure; HttpOnly; SameSite=Lax/);
  assert.match(res.headers.get('cache-control'),/no-store/);
  assert.deepEqual(await res.json(),{enabled:true,user:{email,favorites:['pivoine']}});
});

test('lecture du profil, écriture limitée aux favoris et déconnexion',async t=>{
  t.mock.method(globalThis,'fetch',async(url,init)=>{
    assert.equal(init.headers.Authorization,'Bearer '+token);
    if(url.endsWith('logout?scope=local'))return new Response(null,{status:204});
    assert.ok(url.endsWith('/user'));
    if(init.method==='PUT')assert.deepEqual(JSON.parse(init.body),{data:{velga_favorites:['pivoine']}});
    return Response.json(user);
  });
  assert.equal((await (await call(undefined,cookie)).json()).user.email,email);
  assert.equal((await call({action:'favorites',favorites:['pivoine'],role:'admin'},cookie)).status,200);
  assert.match((await call({action:'logout'},cookie)).headers.get('set-cookie'),/Max-Age=0/);
});

test('code refusé ou session expirée',async t=>{
  t.mock.method(globalThis,'fetch',async()=>Response.json({error:'private'},{status:403}));
  const res=await call({action:'verify',email,code:'111111'});
  assert.equal(res.headers.get('set-cookie'),null);
  assert.equal(res.status,400);
  assert.equal((await (await call(undefined,cookie)).json()).user,null);
});
