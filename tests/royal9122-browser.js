'use strict';
const assert=require('node:assert/strict'),path=require('node:path'),{launch,page,sleep}=require('./lib/cdp');
async function seed(){await MotDoiBoot.load();const E=G.E,l=E.createLife({mode:'world',country:'GB',seed:9122,year:2015,gender:'F'});
  Object.assign(l,{name:'Charlotte',age:18,birthYear:2015,sex:'F',country:'GB',city:'London',royalDate858:'2033-12-01',school:null,pending:[],sched:[],money:100000,alive:true,indep:true,religion:'Anh giáo'});
  l.flags.royal={c:'GB',tier:'direct',role920:'working'};l.partner={name:'James Evans',sex:'M',age:20,status:'married',alive:true};
  const m=(id,name,parent,sex,by,extra)=>Object.assign({id,name,parent,sex,by,alive:true,titles:[],religion837:'Anh giáo'},extra||{});
  const h={cc:'GB',name:'Nhà Windsor',seat:'queen',founder837:'queen',windsorScenario9122:true,members:[m('queen','Elizabeth',null,'F',1926,{titles:[{key:'sovereign',at:1952}]}),m('charles','Charles','queen','M',1948),m('william','William','charles','M',1982),m('harry','Harry','charles','M',1984),m('george','George','william','M',2013),m('player','Charlotte','william','F',2015,{player:true,working:true})]};
  l.flags.royal920={v:1,houses:{GB:h},met:{},ledger:[],rel:{}};E.ROYAL858.sync(l,h,'browser fixture');
  l.pending=[E.DEC.royalIdentity858.make(l,()=>.5,{id:'player'})];l.pending[0].manual=true;
  localStorage.setItem('mkn.current',JSON.stringify({life:l,cohort:[],auto:false,speed:1}));
}
(async()=>{const server=require('node:child_process').spawn(process.execPath,['tools/serve.js'],{env:{...process.env,PORT:'8792',MOTDOI_ROOT:'dist'},stdio:'ignore'});await sleep(800);let chrome;try{chrome=await launch();for(const width of [390,1280]){
  const p=await page(chrome,'http://127.0.0.1:8792/',{width,height:950});await p.eval(seed);await p.reload();await p.eval(async()=>{await MotDoiBoot.load();document.querySelector('#resumeBtn')?.click();});await sleep(500);
  let body=await p.eval(()=>document.body.innerText);assert(body.includes('Vương nữ Charlotte'));assert(body.includes('nhận tước xứ mới'));assert(body.includes('rút HRH'));
  assert(await p.eval(()=>document.documentElement.scrollWidth<=innerWidth+1));
  await p.eval(()=>Array.from(document.querySelectorAll('.opt')).find(b=>b.innerText.includes('nhận tước xứ mới'))?.click());await sleep(450);
  body=await p.eval(()=>document.body.innerText);assert(body.includes('Nữ Bá tước xứ'));assert(!body.includes('NaN'));assert.deepEqual(p.errors,[]);
  await p.screenshot(path.resolve('.cache','royal9122-'+width+'.png'));p.close();
}}finally{if(chrome)await chrome.close();server.kill();}console.log('PASS royal9122 browser: marriage title, no errors/overflow at 390/1280');})().catch(e=>{console.error(e);process.exit(1);});
