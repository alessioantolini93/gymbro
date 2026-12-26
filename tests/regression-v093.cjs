/* Gymbro v0.9.3: shared Flex icon, synthetic DOM. */
'use strict';
const fs=require('node:fs'),path=require('node:path');
function suite(source){
 const passed=[],check=(x,m)=>{if(!x)throw Error(m);},test=(n,f)=>{f();passed.push(n);};
 const stored={},nodes={},node=s=>nodes[s]??={innerHTML:'',hidden:true,textContent:'',dataset:{},scrollTop:0,scrollLeft:0,classList:{toggle(){}},setAttribute(){},removeAttribute(){}};
 const doc={visibilityState:'visible',activeElement:null,querySelector:node,querySelectorAll:()=>[],addEventListener(){}};
 const a=new Function('document','localStorage','window','navigator','location','confirm','setTimeout','clearTimeout','setInterval','requestAnimationFrame',source+'\nreturn {get db(){return db},KEY,uiIcon,home,homeFrequency,schede,history,save};')(doc,{getItem:k=>stored[k]??null,setItem:(k,v)=>stored[k]=v},{scrollTo(){},addEventListener(){}},{},{protocol:'file:'},()=>true,()=>0,()=>{},()=>0,fn=>fn());
 const gym=a.uiIcon('workout'),flex=a.uiIcon('cal');
 test('Flex uses approved path and accessible decorative SVG; gym unchanged',()=>{check(flex.includes('M21 77C13 61 24 48')&&flex.includes('aria-hidden="true"')&&flex.includes('stroke-width="7.5"'),'Flex');check(gym.includes('m6 6 12 12')&&gym!==flex,'gym');check(!source.includes('M5 19c-2-4 0-7'),'old path removed');});
 const s={id:'synthetic',nome:'Synthetic cal',disciplina:'calisthenics',fine:new Date().toISOString(),esercizi:[{reali:[{fatta:true}]}]};
 // Use a recent, valid empty exercise list for read-only home/diary rendering.
 s.esercizi=[];a.db.sessioni.push(s);a.save();
 test('home and latest session use shared Flex icon',()=>{const h=a.home();check(a.homeFrequency([s]).includes(flex)&&h.split(flex).length-1===2,'home + latest');check(h.includes(gym),'gym');});
 test('plans and diary use same icon without archive writes',()=>{const before=JSON.stringify(a.db),disk=stored[a.KEY];check(a.schede().includes(flex)&&a.history().includes(flex),'shared icon');check(JSON.stringify(a.db)===before&&stored[a.KEY]===disk,'read only');});
 return passed;
}
if(typeof require!=='undefined'&&typeof module!=='undefined'&&require.main===module){const r=suite(fs.readFileSync(path.resolve(__dirname,'../app.js'),'utf8'));r.forEach(x=>console.log('PASS '+x));console.log(r.length+'/'+r.length+' passed');}
