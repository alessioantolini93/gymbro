'use strict';
const fs=require('node:fs');
const path=require('node:path');

function suite(source){
const handlers={},winHandlers={},nodes={},stored={};let confirmValue=true,confirmations=0,formFields=[],historyEntries=[],historyIndex=0;
const node=s=>nodes[s]??={innerHTML:'',hidden:true,textContent:'',dataset:{},scrollTop:0,scrollLeft:0,classList:{toggle(){}},setAttribute(){},removeAttribute(){}};
const doc={visibilityState:'visible',activeElement:null,querySelector:s=>s==='#libMode'||s==='#libEquipEdit'||s==='#libFactorWrap'||s==='#libFactor'||s==='#extra'||s==='#extraFactorWrap'?nodes[s]||null:node(s),querySelectorAll:s=>s.startsWith('#libraryForm input')?formFields:[],addEventListener:(k,fn)=>(handlers[k]??=[]).push(fn)};
const win={scrollTo(){},matchMedia:()=>({matches:true}),addEventListener:(k,fn)=>(winHandlers[k]??=[]).push(fn),history:{replaceState(s){historyEntries[historyIndex]=s;},pushState(s){historyEntries=historyEntries.slice(0,historyIndex+1);historyEntries.push(s);historyIndex++;},go(delta){historyIndex+=delta;for(const fn of winHandlers.popstate||[])fn({state:historyEntries[historyIndex]});},back(){this.go(-1);}}};
const api=new Function('document','localStorage','window','navigator','location','confirm','setTimeout','clearTimeout','setInterval','requestAnimationFrame',source+'\nreturn {get db(){return db},get page(){return page},get libEdit(){return libEdit},get search(){return libSearch},get group(){return libGroup},get planView(){return planView},get navIndex(){return navIndex},go,openView,goBack,render,importPlan,createCatalogExercise,libTransaction,library,libraryEditor,schede,workout,settings,plannedText,updateFactors,allowLeave,onSwipeStart,onSwipeMove,onSwipeEnd,modeOf};')(doc,{getItem:k=>stored[k]??null,setItem:(k,v)=>stored[k]=v},win,{standalone:true},{protocol:'file:'},()=>{confirmations++;return confirmValue;},()=>0,()=>{},()=>0,fn=>fn());
const check=(x,m)=>{if(!x)throw Error(m);};
const fire=(k,target)=>{for(const fn of handlers[k]||[])fn({target});};
const click=(act,id)=>fire('click',{closest:()=>({dataset:{act,id}})});
const e=api.libTransaction(()=>api.createCatalogExercise('Synthetic','Gambe','manubri'));
api.go('import');api.go('library');fire('input',{id:'libSearch',value:'Syn',dataset:{}});fire('change',{id:'libGroup',value:'Gambe',dataset:{}});node('#screen').scrollTop=173;
click('libEdit',e.id);check(api.libEdit===e.id,'open editor');
click('navBack');check(api.page==='library'&&api.libEdit===null&&api.search==='Syn'&&api.group==='Gambe'&&node('#screen').scrollTop===173,'back filters and scroll');
click('libEdit',e.id);
formFields=[{id:'libName',name:'nome',value:'Changed'}];confirmValue=false;click('navBack');check(api.libEdit===e.id&&confirmations===1,'dirty back guard');
win.history.back();check(api.libEdit===e.id&&confirmations===2,'native back guard');
confirmValue=true;click('navBack');check(api.libEdit===null,'approved back');
formFields=[];api.render();click('libEdit',e.id);
const edge={touches:[{clientX:12,clientY:100}],target:{closest:()=>null}};
api.onSwipeStart(edge);api.onSwipeMove({touches:[{clientX:18,clientY:160}],cancelable:true,preventDefault(){throw Error('vertical prevented');}});api.onSwipeEnd({changedTouches:[{clientX:150,clientY:160}]});check(api.libEdit===e.id,'vertical ignored');
let prevented=false;api.onSwipeStart(edge);api.onSwipeMove({touches:[{clientX:60,clientY:102}],cancelable:true,preventDefault(){prevented=true;}});api.onSwipeEnd({changedTouches:[{clientX:130,clientY:103}]});check(prevented&&api.libEdit===null,'edge swipe back');
api.importPlan({schema:'gymbro.scheda.v1',nome:'Test plan',esercizi:[{nome:'Synthetic',gruppo:'Gambe',attrezzo:'manubri',serie:[{kg:4,ripetizioni:10},{kg:4,ripetizioni:10}]}]});
const p=api.db.schede[0];check(!api.schede().includes('Esempi e strumenti avanzati')&&api.schede().includes('data-act="planView"')&&api.schede().includes('Importa JSON'),'import/plan actions');
click('planView',p.id);check(api.page==='plan'&&api.planView===p.id&&node('#main').innerHTML.includes('2 × 10 rep · 4 kg'),'plan preview');
click('navBack');check(api.page==='import','plan back');
api.go('library');click('libEdit',e.id);
nodes['#libMode']={value:'standard'};nodes['#libEquipEdit']={value:'manubri'};nodes['#libFactorWrap']={};nodes['#libFactor']={};api.updateFactors();check(nodes['#libFactorWrap'].hidden&&nodes['#libFactor'].disabled,'factor hidden standard');
nodes['#libMode'].value='unilaterale';api.updateFactors();check(!nodes['#libFactorWrap'].hidden&&!nodes['#libFactor'].disabled,'factor visible pair');
nodes['#libEquipEdit'].value='manubrio';api.updateFactors();check(nodes['#libFactorWrap'].hidden,'factor hidden single');
check(api.libraryEditor().includes('Nomi alternativi')&&api.libraryEditor().includes('Opzioni avanzate'),'advanced editor');
check(api.settings().includes('data-go="support"'),'diagnostics moved');api.go('support');check(node('#main').innerHTML.includes('data-ui-detail="diagnostics"'),'diagnostics accessible');
check(api.db.schede.length===1&&api.db.sessioni.length===0,'navigation does not mutate archive');
return 'OK: navigation, filters/scroll, unsaved guard, native back, horizontal/vertical swipe, plan preview, conditional factor, collapsed actions, archive';
}

console.log(suite(fs.readFileSync(path.resolve(__dirname,'../app.js'),'utf8')));
