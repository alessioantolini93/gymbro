/* Gymbro v0.9.4: original brand artwork, synthetic DOM. */
'use strict';
const fs=require('node:fs'),path=require('node:path');
function suite(source,html,css){
 const passed=[],check=(x,m)=>{if(!x)throw Error(m);},test=(n,f)=>{f();passed.push(n);};
 const stored={},nodes={},node=s=>nodes[s]??={innerHTML:'',hidden:true,textContent:'',dataset:{},scrollTop:0,scrollLeft:0,classList:{toggle(){}},setAttribute(){},removeAttribute(){}};
 const doc={visibilityState:'visible',activeElement:null,querySelector:node,querySelectorAll:()=>[],addEventListener(){}};
 const a=new Function('document','localStorage','window','navigator','location','confirm','setTimeout','clearTimeout','setInterval','requestAnimationFrame',source+'\nreturn {get db(){return db},KEY,home,homeAthlete,importPlan,start,save};')(doc,{getItem:k=>stored[k]??null,setItem:(k,v)=>stored[k]=v},{scrollTo(){},addEventListener(){}},{},{protocol:'file:'},()=>true,()=>0,()=>{},()=>0,fn=>fn());
 test('home artwork exactly matches original header SVG geometry',()=>{const header=html.match(/<svg class="brand-athlete"[\s\S]*?<\/svg>/)?.[0];check(header&&a.homeAthlete()===header.replace('class="brand-athlete"','class="home-athlete"'),'same vector');check(a.homeAthlete().includes('aria-hidden="true"'),'decorative');});
 test('idle hero contains original athlete, text and plan navigation, no castle graphic',()=>{const before=JSON.stringify(a.db),disk=stored[a.KEY],h=a.home();check(h.includes(a.homeAthlete())&&h.includes('Costruisci<br><span>la tua<br>forza.</span>')&&h.includes('Il castello')&&h.includes('data-go="import"'),'idle');check(!h.includes('home-castle')&&h.includes('home-week-days')&&h.includes('home-frequency'),'weekly home');check(JSON.stringify(a.db)===before&&stored[a.KEY]===disk,'read only');});
 test('active hero remains dedicated to workout and progress',()=>{a.importPlan({schema:'gymbro.scheda.v1',nome:'Synthetic workout',esercizi:[{nome:'Synthetic push',gruppo:'Pettorali',attrezzo:'corpo_libero',origine:'PT',recuperoSecondi:0,serie:[{kg:0,ripetizioni:5}]}]});a.start(a.db.schede[0]);const h=a.home();check(!h.includes('home-athlete')&&h.includes('Synthetic workout')&&h.includes('Riprendi allenamento')&&h.includes('0/1 serie previste')&&h.includes('data-go="workout"'),'active');});
 test('artwork uses responsive grid and intrinsic SVG aspect ratio',()=>{check(css.includes('.home-hero-visual{display:grid;grid-template-columns:minmax(0,43%) minmax(0,57%)')&&css.includes('.home-athlete{display:block;width:100%;height:auto')&&!css.includes('.home-castle'),'layout rules');check(html.includes('icon-192-v092.png'),'Iron unchanged');});
 return passed;
}
if(typeof require!=='undefined'&&typeof module!=='undefined'&&require.main===module){const root=path.resolve(__dirname,'..'),r=suite(...['app.js','index.html','style.css'].map(p=>fs.readFileSync(path.join(root,p),'utf8')));r.forEach(x=>console.log('PASS '+x));console.log(r.length+'/'+r.length+' passed');}
