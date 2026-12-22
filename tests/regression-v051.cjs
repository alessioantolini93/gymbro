
'use strict';
const fs=require('node:fs');const path=require('node:path');
async function suite(source,crypto,TextEncoder,AbortController){
const copy=x=>JSON.parse(JSON.stringify(x));
const owners={alice:[],bob:[]},tokens={alice:'alice',bob:'bob'};
let fail=false,race=false,refreshes=0,offline=false,postCount=0;
function response(status,value){return {ok:status>=200&&status<300,status,text:async()=>value===undefined?'':JSON.stringify(value)};}
const fetch=async(url,opt)=>{
 if(fail)throw Error('network');
 const p=url.split('.supabase.co')[1],body=opt.body?JSON.parse(opt.body):null;
 if(p.includes('/token?grant_type=password')){const owner=body.email;if(body.password!=='synthetic'||!owners[owner])return response(400);return response(200,{access_token:owner,refresh_token:owner,expires_in:3600,user:{id:owner,email:owner+'@example.invalid'}});}
 if(p.includes('/token?grant_type=refresh_token')){refreshes++;const owner=body.refresh_token;return response(200,{access_token:owner,refresh_token:owner,expires_in:3600,user:{id:owner,email:owner+'@example.invalid'}});}
 const owner=opt.headers.Authorization?.slice(7);if(!owners[owner])return response(401);
 if(p.startsWith('/auth/v1/logout'))return response(204);
 const rows=owners[owner];
 if(opt.method==='POST'){postCount++;if(race){race=false;rows.push({revision:body.revision,created_at:new Date().toISOString(),payload:{...copy(rows.at(-1).payload),nickname:'Other device'}});return response(409);}if(rows.some(r=>r.revision===body.revision))return response(409);rows.push({revision:body.revision,created_at:new Date().toISOString(),payload:copy(body.payload)});return response(201);}
 let result=rows.slice().sort((a,b)=>b.revision-a.revision);
 const eqRev=p.match(/&revision=eq\.(\d+)/);if(eqRev)result=result.filter(r=>r.revision===Number(eqRev[1]));
 result=result.slice(0,p.includes('limit=30')?30:1);if(!p.includes('created_at,payload'))result=result.map(({revision,created_at})=>({revision,created_at}));return response(200,copy(result));
};
function app(stored={}){
 const nodes={},handlers={},node=s=>nodes[s]??={innerHTML:'',hidden:true,textContent:'',dataset:{},scrollTop:0,scrollLeft:0,classList:{toggle(){}},setAttribute(){},removeAttribute(){}};
 const doc={visibilityState:'visible',activeElement:null,querySelector:node,querySelectorAll:()=>[],addEventListener:(k,fn)=>(handlers[k]??=[]).push(fn)};
 const a=new Function('document','localStorage','window','navigator','location','confirm','setTimeout','clearTimeout','setInterval','requestAnimationFrame','fetch','crypto','TextEncoder','AbortController',source+'\nreturn {get db(){return db},get state(){return cloudState},get session(){return cloudSession},get latest(){return cloudLatest},get broken(){return cloudLocalBroken},cloudLogin,cloudSync,cloudRestore,cloudLogout,cloudPayload,cloudHash,cloudSame,cloudRead,cloudCheckLocal,save,go};')(doc,{getItem:k=>stored[k]??null,setItem:(k,v)=>stored[k]=v},{scrollTo(){},addEventListener(){}},{get onLine(){return !offline;}},{protocol:'file:'},()=>true,()=>0,()=>{},()=>0,fn=>fn(),fetch,crypto,TextEncoder,AbortController);
 return {a,stored};
}
const passed=[],check=(x,m)=>{if(!x)throw Error(m);};
async function test(n,fn){await fn();passed.push(n);}
const A=app(),a=A.a;
await test('first authenticated upload retains local data',async()=>{a.db.nickname='Synthetic';a.save();await a.cloudLogin('alice','synthetic');check(a.state==='synced'&&owners.alice.length===1&&owners.alice[0].payload.nickname==='Synthetic','first upload');check(!A.stored['gymbro.v01'].includes('refresh_token'),'credentials separated');});
await test('same archive does not create duplicate revision',async()=>{await a.cloudSync();check(owners.alice.length===1&&a.state==='synced','dedup');a.db.timer={deadline:1};a.save();await a.cloudSync();check(owners.alice.length===1,'timer excluded');});
await test('local update creates immutable revision',async()=>{a.db.nickname='Updated';a.save();await a.cloudSync();check(owners.alice.length===2&&owners.alice[0].payload.nickname==='Synthetic'&&owners.alice[1].payload.nickname==='Updated','revision');});
const B=app(),b=B.a;
await test('fresh install never uploads blank archive',async()=>{const n=postCount;await b.cloudLogin('alice','synthetic');check(b.state==='restore'&&owners.alice.length===2&&postCount===n,'empty upload');});
await test('restore recovers fresh install without modifying cloud',async()=>{await b.cloudRestore(2);check(b.db.nickname==='Updated'&&b.state==='synced'&&owners.alice.length===2,'restore');});
await test('offline updates remain local and retry',async()=>{offline=true;b.db.nickname='Offline edit';b.save();await b.cloudSync();check(b.state==='offline'&&owners.alice.length===2,'offline');offline=false;await b.cloudSync();check(owners.alice.length===3&&b.state==='synced','retry');});
await test('stale device cannot silently overwrite newer revision',async()=>{a.db.nickname='Stale edit';a.save();const n=postCount;await a.cloudSync();check(a.state==='conflict'&&postCount===n&&a.db.nickname==='Stale edit','stale');});
await test('explicit choice is bound to displayed revision',async()=>{b.db.nickname='Even newer';b.save();await b.cloudSync();const n=postCount;await a.cloudSync(3);check(a.state==='conflict'&&postCount===n,'stale consent');});
await test('explicit conflict choice creates a new revision',async()=>{await a.cloudSync(4);check(a.state==='synced'&&owners.alice.length===5&&owners.alice[3].payload.nickname==='Even newer'&&owners.alice[4].payload.nickname==='Stale edit','manual keep');});
await test('old restore appends new revision and saves local rescue',async()=>{await a.cloudRestore(1);check(a.db.nickname==='Synthetic'&&owners.alice.length===6&&owners.alice[5].payload.nickname==='Synthetic','historical restore');check(a.cloudRead('gymbro.v01.cloud.rescue').dati.nickname==='Stale edit','rescue');});
await test('network failure never changes local or cloud data',async()=>{a.db.nickname='Network edit';a.save();fail=true;await a.cloudSync();fail=false;check(a.state==='error'&&owners.alice.length===6&&a.db.nickname==='Network edit','network');await a.cloudSync();check(owners.alice.length===7,'retry');});
await test('simultaneous revision conflict does not overwrite',async()=>{race=true;a.db.nickname='Race local';a.save();await a.cloudSync();check(a.state==='conflict'&&owners.alice.length===8&&owners.alice[7].payload.nickname==='Other device'&&a.db.nickname==='Race local','CAS');});
await test('different account cannot inherit local cloud archive',async()=>{await a.cloudLogout();await a.cloudLogin('bob','synthetic');check(a.state==='conflict'&&owners.bob.length===0,'account binding');});
await test('invalid local JSON preserved and automatic writes blocked',async()=>{const C=app({'gymbro.v01':'{invalid'});check(C.a.broken&&C.stored['gymbro.v01']==='{invalid','preserve bad raw');C.a.db.nickname='Not safe';check(!C.a.save()&&C.stored['gymbro.v01']==='{invalid','block write');await C.a.cloudLogin('alice','synthetic');check(C.a.state==='restore'&&owners.alice.length===8,'block sync');await C.a.cloudRestore(8);check(C.a.db.nickname==='Other device'&&!C.a.broken&&owners.alice.length===8,'recover corrupt archive');check(C.a.cloudRead('gymbro.v01.cloud.rescue').raw_archive==='{invalid','retain damaged raw archive');});
await test('authentication refresh without password',async()=>{const D=app();await D.a.cloudLogin('alice','synthetic');const s=JSON.parse(D.stored['gymbro.v01.cloud.auth']);s.expires_at=0;D.stored['gymbro.v01.cloud.auth']=JSON.stringify(s);await D.a.cloudSync();check(refreshes===1&&D.a.state==='restore','refresh');});
await test('complete archive and active series survive cloud recovery',async()=>{const E=app(),e=E.a;const plan={id:'synthetic-plan',schema:'gymbro.scheda.v1',nome:'Test',esercizi:[{id:'exercise-1',nome:'Synthetic bench',gruppo:'Pettorali',attrezzo:'manubri',origine:'PT',recuperoSecondi:90,serie:[{kg:4,ripetizioni:10}]}]};e.db.schede.push(copy(plan));e.db.sessioni.push({...copy(plan),id:'finished',fine:'2026-01-01T10:00:00Z',inizio:'2026-01-01T09:00:00Z',esercizi:plan.esercizi.map(x=>({...x,reali:[{kg:4,ripetizioni:10,fatta:true}],rir:2,note:'Synthetic'}))});e.db.attiva={...copy(plan),id:'active',inizio:'2026-01-02T09:00:00Z',esercizi:plan.esercizi.map(x=>({...x,reali:[{kg:4,ripetizioni:10,fatta:true}],rir:null,note:''}))};e.db.nickname='Synthetic complete';e.db.armeria={attrezzi:{manubri:{tara:2,quantita:2},bilanciere:{tara:3,quantita:1},sagomato:{tara:6,quantita:1}},dischi:[{kg:1,quantita:4}]};e.db.protocolli=[];e.save();await e.cloudLogin('bob','synthetic');check(e.state==='synced'&&owners.bob.length===1,'complete upload');const F=app();await F.a.cloudLogin('bob','synthetic');await F.a.cloudRestore(1);check(F.a.db.schede.length===1&&F.a.db.sessioni.length===1&&F.a.db.attiva.esercizi[0].reali[0].fatta&&F.a.db.armeria.dischi[0].quantita===4&&F.a.db.libreria.esercizi.length===1,'full restore');});
return passed;
}
if(typeof require!=='undefined'&&typeof module!=='undefined'&&require.main===module)suite(fs.readFileSync(path.resolve(__dirname,'../app.js'),'utf8'),require('node:crypto').webcrypto,TextEncoder,AbortController).then(r=>{r.forEach(x=>console.log('PASS '+x));console.log(r.length+'/'+r.length+' passed');}).catch(e=>{console.error(e);process.exitCode=1;});
