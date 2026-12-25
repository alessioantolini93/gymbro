'use strict';
const fs=require('node:fs');const path=require('node:path');

function suite(source){
const handlers={},nodes={},stored={};const node=s=>nodes[s]??={innerHTML:'',hidden:true,textContent:'',dataset:{},scrollTop:0,scrollLeft:0,classList:{toggle(){}},setAttribute(){},removeAttribute(){}};
const doc={visibilityState:'visible',activeElement:null,querySelector:s=>s.startsWith('[data-arm-warning')?null:node(s),querySelectorAll:()=>[],addEventListener:(k,fn)=>(handlers[k]??=[]).push(fn)};
const app=()=>new Function('document','localStorage','window','navigator','location','confirm','setTimeout','clearTimeout','setInterval','requestAnimationFrame',source+'\nreturn {get db(){return db},normalize,normalizeProtocol,storeProtocol,protocolSnapshot,attachProtocol,exportModular,restAfter,importPlan,start,count,total,workout,sessionSchema,protocols,go,protoEditor,metricsByMode};')(doc,{getItem:k=>stored[k]??null,setItem:(k,v)=>stored[k]=v},{scrollTo(){},addEventListener(){}},{},{protocol:'file:'},()=>true,()=>0,()=>{},()=>0,fn=>fn());
let a=app();const check=(x,m)=>{if(!x)throw Error(m);};
const click=(act,i=0,j=0)=>{for(const fn of handlers.click||[])fn({target:{closest:()=>({dataset:{act,i:String(i),j:String(j)}})}});};
const e=(name,mode,rows,attrezzo='corpo_libero')=>({nome:name,attrezzo,modalita:mode,gruppo:'Altro',recuperoSecondi:15,serie:rows});
const dur=e('Corda','durata',[{kg:0,secondi:30},{kg:0,secondi:30}]);
const std=e('Push','standard',[{kg:0,ripetizioni:8},{kg:0,ripetizioni:8}]);
const uni=e('Row','unilaterale',[{kg:4,sinistra:10,destra:10},{kg:4,sinistra:10,destra:10}],'manubrio');
const tempo=e('Negative','tempo',[{kg:0,ripetizioni:3,eccentricaSecondi:5},{kg:0,ripetizioni:3,eccentricaSecondi:5}]);
const proto={schema:'gymbro.protocollo.v1',nome:'Synthetic protocol',blocchi:[{nome:'Warmup',tipo:'sequenziale',esercizi:[dur]},{nome:'Circuit',tipo:'circuito',giri:2,recuperoEsercizi:0,recuperoGiri:30,esercizi:[std,uni,tempo]}]};
const q=a.storeProtocol(proto);check(q&&a.protocols().length===1,'store');
for(const bad of [{...proto,blocchi:[{tipo:'superserie',giri:2,esercizi:[std]}]},{...proto,blocchi:[{tipo:'circuito',giri:3,esercizi:[std,uni]}]}]){let rejected=false;try{a.normalizeProtocol(bad)}catch{rejected=true}check(rejected,'invalid block');}
a.importPlan({schema:'gymbro.scheda.v1',nome:'Legacy',esercizi:[{nome:'Bench',attrezzo:'manubri',serie:[{kg:4,ripetizioni:10}]}]});
const p=a.db.schede[0];a.attachProtocol(p.id,q.id,'inizio');check(p.schema==='gymbro.scheda.v3'&&p.esercizi.length===5&&p.blocchi.length===3,'attach');
const before=JSON.stringify(p);a.storeProtocol({...proto,nome:'Edited'},q.id);check(JSON.stringify(p)===before,'snapshot independence');
const exported=a.exportModular(p),re=a.normalize(exported);check(re.esercizi.length===5&&re.blocchi.length===3,'v3 roundtrip');
a.start(p);let s=a.db.attiva;check(s.schema==='gymbro.risultati.v3'&&s.blocchi.length===3,'start');
check(a.workout().includes('Giro 1/2')&&a.workout().includes('PROSSIMO ESERCIZIO'),'circuit UI');
click('done',1,0);check(!a.db.timer,'zero rest');click('done',3,0);check(!a.db.timer,'out of order');click('done',2,0);check(a.db.timer&&a.db.timer.nome==='Row','round rest');
check(a.count(s)===3&&a.total(s)===120,'count and volume exactly once');
click('done',2,0);check(a.count(s)===2,'undo');click('done',2,0);
const snap=JSON.stringify(s);for(const k of Object.keys(handlers))delete handlers[k];a=app();s=a.db.attiva;check(JSON.stringify(s)===snap&&a.count(s)===3,'resume');
click('done',1,1);click('done',2,1);click('done',3,1);click('done',0,0);click('done',0,1);click('done',4,0);check(a.count(s)===9&&a.total(s)===360,'mixed total');
click('finish');check(a.db.sessioni.length===1&&a.db.sessioni[0].schema==='gymbro.risultati.v3','archive');
check(a.metricsByMode(a.db.sessioni[0].esercizi).durata.seconds===60,'metrics');
return 'PASS: protocol validation, snapshots, v3 round trip, all modes, skipped order, zero/round rest, resume, counts, volume, archive';
}

console.log(suite(fs.readFileSync(path.resolve(__dirname,'../app.js'),'utf8')));


function editorSuite(source){
const handlers={},nodes={},stored={};let confirmValue=true;
const node=s=>nodes[s]??={innerHTML:'',hidden:true,textContent:'',dataset:{},scrollTop:0,scrollLeft:0,classList:{toggle(){}},setAttribute(){},removeAttribute(){}};
const d={visibilityState:'visible',activeElement:null,querySelector:s=>node(s),querySelectorAll:()=>[],addEventListener:(k,fn)=>(handlers[k]??=[]).push(fn)};
const a=new Function('document','localStorage','window','navigator','location','confirm','setTimeout','clearTimeout','setInterval','requestAnimationFrame',source+'\nreturn {get db(){return db},get page(){return page},get planView(){return planView},get dirty(){return protoDirty},draftProtocol,go,goBack,libTransaction,createCatalogExercise,protocols,protoEditor,storeProtocol};')(d,{getItem:k=>stored[k]??null,setItem:(k,v)=>stored[k]=v},{scrollTo(){},addEventListener(){}},{},{protocol:'file:'},()=>confirmValue,()=>0,()=>{},()=>0,fn=>fn());
const check=(x,m)=>{if(!x)throw Error(m);};
const fire=(k,target)=>{for(const fn of handlers[k]||[])fn({target});};
const click=(act,i=0,j=0,id)=>fire('click',{closest:()=>({dataset:{act,i:String(i),j:String(j),id}})});
const change=(key,value,b=0,e=-1,r=-1,min=0,max=1800)=>fire('change',{dataset:{proto:key,b:String(b),e:String(e),r:String(r)},value:String(value),min:String(min),max:String(max)});
const first=a.libTransaction(()=>a.createCatalogExercise('Synthetic one','Altro','corpo_libero')),second=a.libTransaction(()=>a.createCatalogExercise('Synthetic two','Altro','manubri'));
a.go('import');a.go('protocols');click('protoNew');check(a.page==='protocolEdit','editor route');
change('name','Two rounds');change('tipo','superserie');node('#protoPick-0').value=first.id;click('protoExAdd');node('#protoPick-0').value=second.id;click('protoExAdd');
change('modalita','unilaterale',0,1);change('factor',2,0,1);change('sinistra',7,0,1,0,0,1000);change('destra',8,0,1,0,0,1000);change('kg',4,0,1,0,0,1000);change('giri',3,0,-1,-1,1,50);change('recuperoGiri',45,0);
check(a.draftProtocol().blocchi[0].esercizi[1].serie.length===3&&a.draftProtocol().blocchi[0].esercizi[1].attrezziPerRipetizione===2,'editor row fields');
confirmValue=false;a.goBack();check(a.page==='protocolEdit','unsaved guard');confirmValue=true;click('protoSave');check(a.page==='protocols'&&a.protocols().length===1,'save editor');
let p=a.protocols()[0];check(p.blocchi[0].tipo==='superserie'&&p.blocchi[0].giri===3&&p.blocchi[0].recuperoGiri===45&&p.blocchi[0].esercizi[1].serie[0].sinistra===7,'saved editor values');
click('protoEdit',0,0,p.id);change('name','Abandoned');a.goBack();click('protoEdit',0,0,p.id);check(a.draftProtocol().nome==='Two rounds','discard draft');
click('protoDuplicate');check(a.protocols().length===2,'duplicate');click('protoEdit',0,0,p.id);click('protoDelete');check(a.protocols().length===1,'delete');
return 'PASS: editor, all mode fields, superserie, resize rounds, discard, duplicate/delete';
}

console.log(editorSuite(fs.readFileSync(path.resolve(__dirname,'../app.js'),'utf8')));


function backupSuite(source){
const handlers={},nodes={},stored={};
const node=s=>nodes[s]??={innerHTML:'',hidden:true,textContent:'',dataset:{},scrollTop:0,scrollLeft:0,classList:{toggle(){}},setAttribute(){},removeAttribute(){}};
const doc={visibilityState:'visible',activeElement:null,querySelector:s=>node(s),querySelectorAll:()=>[],addEventListener:(k,fn)=>(handlers[k]??=[]).push(fn)};
const a=new Function('document','localStorage','window','navigator','location','confirm','setTimeout','clearTimeout','setInterval','requestAnimationFrame',source+'\nreturn {get db(){return db},storeProtocol,protocolSnapshot,start,protocols,total,armoryData,storeArmory,paintWorkoutWarning,normalize,go};')(doc,{getItem:k=>stored[k]??null,setItem:(k,v)=>stored[k]=v},{scrollTo(){},addEventListener(){}},{},{protocol:'file:'},()=>true,()=>0,()=>{},()=>0,fn=>fn());
const check=(x,m)=>{if(!x)throw Error(m);};
const e=(nome)=>({nome,attrezzo:'manubri',gruppo:'Altro',serie:[{kg:4,ripetizioni:10},{kg:4,ripetizioni:10}]});
const p=a.storeProtocol({schema:'gymbro.protocollo.v1',nome:'Synthetic pair',blocchi:[{nome:'Pair',tipo:'superserie',giri:2,recuperoEsercizi:5,recuperoGiri:35,esercizi:[e('First'),e('Second')]}]});
const data=a.protocolSnapshot(p);a.start({id:p.id,nome:p.nome,...data});const s=a.db.attiva;
const click=(act,i,j)=>{for(const fn of handlers.click||[])fn({target:{closest:()=>({dataset:{act,i:String(i),j:String(j)}})}});};
click('done',0,0);check(a.db.timer.nome==='First'&&a.db.timer.deadline-Date.now()>4000,'superset intermediate rest');
click('done',1,0);check(a.db.timer.nome==='Second'&&a.db.timer.deadline-Date.now()>34000,'superset round rest');
const backup=JSON.parse(JSON.stringify(a.db));
a.db.attiva.esercizi[0].reali[0].kg=0;a.db.protocolloTest='changed';stored['gymbro.v01']=JSON.stringify(a.db);a.go('backupSettings');
const restore=handlers.change[0];return Promise.resolve(restore({target:{id:'restore',dataset:{},files:[{text:async()=>JSON.stringify({schema:'gymbro.backup.v1',dati:backup})}]}})).then(()=>{check(a.db.attiva.esercizi[0].reali[0].kg===0,'preview does not restore');click('restoreCommit',0,0);check(a.protocols().length===1&&a.db.attiva.blocchi.length===1,'restore protocols and active block');check(a.db.attiva.esercizi[0].reali[0].fatta&&a.total(a.db.attiva)===240,'restore actuals and volume');return 'PASS: superserie timer and complete backup restoration';});
}

backupSuite(fs.readFileSync(path.resolve(__dirname,'../app.js'),'utf8')).then(console.log).catch(e=>{console.error(e);process.exitCode=1;});
