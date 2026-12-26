/* Gymbro v0.9.2: local-week home, read-only rendering. Synthetic data. */
'use strict';
const fs=require('node:fs'),path=require('node:path');
function suite(source){
 const passed=[],check=(x,m)=>{if(!x)throw Error(m);},test=(n,f)=>{f();passed.push(n);};
 const stored={},nodes={},handlers={},node=s=>nodes[s]??={innerHTML:'',hidden:true,textContent:'',dataset:{},scrollTop:0,scrollLeft:0,classList:{toggle(){}},setAttribute(){},removeAttribute(){}};
 const doc={visibilityState:'visible',activeElement:null,querySelector:node,querySelectorAll:()=>[],addEventListener:(k,fn)=>(handlers[k]??=[]).push(fn)};
 const a=new Function('document','localStorage','window','navigator','location','confirm','setTimeout','clearTimeout','setInterval','requestAnimationFrame',source+'\nreturn {get db(){return db},KEY,home,homeWeekDays,homeWeekMarkup,weekSummary,historyDay,homeFrequency,importPlan,start,save,sessionProgress,historyDate};')(doc,{getItem:k=>stored[k]??null,setItem:(k,v)=>stored[k]=v},{scrollTo(){},addEventListener(){}},{},{protocol:'file:'},()=>true,()=>0,()=>{},()=>0,fn=>fn());
 const exercise={nome:'Synthetic',gruppo:'Pettorali',attrezzo:'corpo_libero',origine:'PT',recuperoSecondi:0,serie:[{kg:0,ripetizioni:5}]};
 const now=new Date(2026,11,26,15),mk=(id,day,disciplina)=>({id,nome:id,fine:new Date(2026,11,day,10).toISOString(),esercizi:[{...exercise,reali:[{kg:0,ripetizioni:5,fatta:true}]}],...(disciplina?{disciplina}:{})});
 const items=[mk('before',20),mk('gym',21),mk('cal',21,'calisthenics'),{...mk('date-only',22),soloData:true,giornoAllenamento:'2026-12-23'},mk('today',26),mk('future',27)];
 test('Monday-Sunday local dates, independent multiple sessions and future exclusion',()=>{const w=a.weekSummary(items,now),d=a.homeWeekDays(w,now);check(d.length===7&&d[0].key==='2026-12-21'&&d[6].key==='2026-12-27','bounds');check(d[0].total===2&&d[0].palestra===1&&d[0].calisthenics===1,'same day');check(d[1].total===0&&d[2].total===1,'date only');check(d[5].today&&d[5].total===1&&d[6].future&&d[6].total===0,'today/future');check(d.reduce((n,x)=>n+x.total,0)===w.items.length,'count');});
 test('week rollover across month/year uses calendar days',()=>{const t=new Date(2027,0,1,13),d=a.homeWeekDays(a.weekSummary([],t),t);check(d[0].key==='2026-12-28'&&d[6].key==='2027-01-03'&&d[4].today,'rollover');});
 test('calendar labels and markers disclose true daily counts',()=>{const h=a.homeWeekMarkup(a.weekSummary(items,now),now);check(h.includes('1 Palestra, 1 Calisthenics')&&h.includes('>2</span>')&&h.includes('oggi')&&h.includes('futuro')&&h.includes('✓'),'labels');});
 test('empty home has date, hero, weekly counts and no fake sessions',()=>{const h=a.home();check(h.includes('home-date')&&h.includes('Costruisci')&&h.includes('home-athlete')&&h.includes('Allenati')&&h.includes('Palestra')&&h.includes('Calisthenics')&&h.includes('Il tuo percorso inizia qui.'),'home');check(!h.includes('Ultimo allenamento'),'empty');});
 test('active session keeps resume and planned progress',()=>{a.importPlan({schema:'gymbro.scheda.v1',nome:'Synthetic plan',esercizi:[exercise]});a.start(a.db.schede[0]);const h=a.home();check(h.includes('Riprendi allenamento')&&h.includes('0/1 serie previste')&&!h.includes('home-athlete'),'active');});
 test('render does not mutate data, escaping remains and latest link works',()=>{a.db.nickname='<img src=x>';a.db.sessioni.push(mk('Latest <test>',25));a.save();const before=JSON.stringify(a.db),disk=stored[a.KEY],h=a.home();check(h.includes('&lt;img src=x&gt;')&&h.includes('Latest &lt;test&gt;')&&h.includes('data-act="viewlast"'),'escaping');check(JSON.stringify(a.db)===before&&stored[a.KEY]===disk,'read only');});
 return passed;
}
if(typeof require!=='undefined'&&typeof module!=='undefined'&&require.main===module){const r=suite(fs.readFileSync(path.resolve(__dirname,'../app.js'),'utf8'));r.forEach(x=>console.log('PASS '+x));console.log(r.length+'/'+r.length+' passed');}
