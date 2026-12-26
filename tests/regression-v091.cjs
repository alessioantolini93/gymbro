/* Gymbro v0.9.1: synthetic DOM, clipboard and downloads. Node >=18. */
'use strict';
const fs=require('node:fs'),path=require('node:path');
async function suite(source){
const passed=[],check=(x,m)=>{if(!x)throw Error(m);};
async function test(n,f){await f();passed.push(n);}
function app(){
 const stored={},nodes={},handlers={},copies=[],downloads=[],blobs=[],dialogs=[];
 let clipboardMode='ok',writeCount=0,resolveWrite,rejectWrite;
 const node=s=>nodes[s]??={innerHTML:'',hidden:true,textContent:'',dataset:{},scrollTop:0,scrollLeft:0,classList:{toggle(){}},setAttribute(){},removeAttribute(){}};
 const create=tag=>{const el={tag,children:[],listeners:{},value:'',open:false,attrs:{},setAttribute(k,v){this.attrs[k]=v;if(k==='open')this.open=true;},append(...a){this.children.push(...a);},addEventListener(k,f){this.listeners[k]=f;},focus(){this.focused=true;},select(){this.selected=true;},setSelectionRange(a,b){this.range=[a,b];},showModal(){this.open=true;},close(){this.open=false;this.listeners.close?.();},remove(){this.removed=true;if(this.id)delete nodes['#'+this.id];},click(){if(tag==='a')downloads.push({name:this.download,text:blobs.at(-1)});else this.listeners.click?.();}};return el;};
 const doc={visibilityState:'visible',activeElement:null,querySelector:s=>s==='#jsonCopyDialog'?nodes[s]||null:node(s),querySelectorAll:()=>[],addEventListener:(k,fn)=>(handlers[k]??=[]).push(fn),createElement:create,body:{append(el){if(el.id){nodes['#'+el.id]=el;dialogs.push(el);}}}};
 const nav={clipboard:{writeText(text){writeCount++;if(clipboardMode==='reject')return Promise.reject(Error('denied'));if(clipboardMode==='pending')return new Promise((resolve,reject)=>{resolveWrite=()=>{copies.push(text);resolve();};rejectWrite=reject;});copies.push(text);return Promise.resolve();}}};
 const a=new Function('document','localStorage','window','navigator','location','confirm','setTimeout','clearTimeout','setInterval','requestAnimationFrame','Blob','URL',source+'\nreturn {get db(){return db},KEY,importPlan,storeProtocol,protocols,storeArmory,portablePlan,armoryData,jsonSharePayload,shareJSON,copyJSON,go,openView,start,historyDetails,planPage,protoEditor,armory,save};')(doc,{getItem:k=>stored[k]??null,setItem:(k,v)=>stored[k]=v},{scrollTo(){},addEventListener(){}},nav,{protocol:'file:'},()=>true,()=>0,()=>{},()=>0,fn=>fn(),class{constructor(parts){blobs.push(parts.join(''));}},{createObjectURL:()=> 'blob:synthetic',revokeObjectURL(){}});
 const click=(act,data={})=>{for(const fn of handlers.click||[])fn({target:{closest:()=>({dataset:{act,...data}})}});};
 return {a,stored,node,nav,copies,downloads,dialogs,click,mode:v=>clipboardMode=v,writes:()=>writeCount,resolve:()=>resolveWrite(),reject:()=>rejectWrite(Error('denied'))};
}
const A=app(),a=A.a;
const e={nome:'Synthetic "bench" è <script>',gruppo:'Pettorali',attrezzo:'manubri',origine:'PT',recuperoSecondi:90,serie:[{kg:4,ripetizioni:10}]};
const raw={schema:'gymbro.scheda.v1',nome:'Synthetic plan',esercizi:[e]};
a.importPlan(raw);const p=a.db.schede[0];
const proto=a.storeProtocol({schema:'gymbro.protocollo.v1',nome:'Synthetic protocol',blocchi:[{nome:'Warmup',tipo:'sequenziale',esercizi:[e]}]});
a.storeArmory({attrezzi:{manubri:{tara:2,quantita:2},bilanciere:{tara:3,quantita:1},sagomato:{tara:6,quantita:1}},dischi:[{kg:1,quantita:4}]});
a.start(p);A.click('done',{i:'0',j:'0'});A.click('finish');const s=a.db.sessioni[0];
const before=JSON.stringify(a.db),disk=A.stored[a.KEY];
for(const [kind,id,act,fileAct] of [['workout',s.id,'copyWorkout','export'],['plan',p.id,'copyPlan','exportPlan'],['protocol',proto.id,'copyProtocol','protoExport'],['armory',null,'copyArmory','armExport']])await test(kind+' clipboard equals file export, click handler and schema',async()=>{
 if(kind==='protocol')a.openView('protocolEdit',null,proto.id);
 A.click(fileAct,id?{id}:{});const dl=A.downloads.at(-1);const expected=a.jsonSharePayload(kind,id);
 check(dl.name===expected.name&&dl.text===JSON.stringify(expected.data,null,2),'file payload');
 const count=A.downloads.length;A.click(act,id?{id}:{});await Promise.resolve();
 check(A.copies.at(-1)===dl.text&&A.downloads.length===count,'same text, no download');
 check(A.node('#toast').textContent==='JSON copiato negli appunti!','success only after write');
});
await test('archive and local storage unchanged by all four copy/export actions',()=>{check(JSON.stringify(a.db)===before&&A.stored[a.KEY]===disk,'read only');});
await test('clipboard rejection provides exact selectable text and closes cleanly',async()=>{A.mode('reject');check(await a.shareJSON('workout',s.id,true)===false,'rejected');const d=A.dialogs.at(-1),field=d.children[2];check(d.open&&field.readOnly&&field.value===JSON.stringify(s,null,2)&&field.selected,'manual copy');d.children[3].click();check(field.range[1]===field.value.length,'select all');d.children[4].click();check(d.removed&&field.value==='','cleanup');});
await test('missing clipboard API still provides manual text without false success',async()=>{delete A.nav.clipboard;A.node('#toast').textContent='';check(await a.shareJSON('plan',p.id,true)===false,'unsupported');const d=A.dialogs.at(-1);check(d.children[2].value===JSON.stringify(a.portablePlan(p),null,2)&&A.node('#toast').textContent==='','no false toast');d.children[4].click();});
await test('missing entity or unconfigured armory does not copy undefined',()=>{const B=app();const count=B.writes();B.a.shareJSON('workout','absent',true);B.a.shareJSON('armory',null,true);check(B.writes()===count&&B.node('#toast').textContent.includes('Nessun dato'),'missing');});
await test('copy controls visible and existing exports remain',()=>{check(a.historyDetails(s).includes('data-act="copyWorkout"')&&a.historyDetails(s).includes('data-act="export"'),'diary');a.openView('plan',null,p.id);check(a.planPage().includes('data-act="copyPlan"')&&a.planPage().includes('data-act="exportPlan"'),'plan');a.openView('protocolEdit',null,proto.id);check(a.protoEditor().includes('data-act="copyProtocol"')&&a.protoEditor().includes('data-act="protoExport"'),'protocol');a.go('armory');check(a.armory().includes('data-act="copyArmory"')&&a.armory().includes('data-act="armExport"'),'armory');});
await test('v1/v2/v3 portable plan copy preserves schema',async()=>{const B=app();for(const raw of [{schema:'gymbro.scheda.v1',nome:'v1',esercizi:[e]},{schema:'gymbro.scheda.v2',nome:'v2',disciplina:'calisthenics',esercizi:[{...e,modalita:'unilaterale',serie:[{kg:2,sinistra:8,destra:7}]}]},{schema:'gymbro.scheda.v3',nome:'v3',blocchi:[{nome:'B',tipo:'sequenziale',esercizi:[e]}]}]){B.a.importPlan(raw);const p=B.a.db.schede.at(-1);check(await B.a.shareJSON('plan',p.id,true),'copied');const obj=JSON.parse(B.copies.at(-1));check(obj.schema===raw.schema&&JSON.stringify(obj)===JSON.stringify(B.a.portablePlan(p)),'portable');}});
return passed;
}
if(typeof require!=='undefined'&&typeof module!=='undefined'&&require.main===module)suite(fs.readFileSync(path.resolve(__dirname,'../app.js'),'utf8')).then(r=>{r.forEach(x=>console.log('PASS '+x));console.log(r.length+'/'+r.length+' passed');}).catch(e=>{console.error(e);process.exitCode=1;});
