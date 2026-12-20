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
