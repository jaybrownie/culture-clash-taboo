'use strict';
(function(){
const $=id=>document.getElementById(id),KEY='culture-clash-v1',labels={J:'Jamaican',A:'American',W:'Workplace',M:'Mixed'};const fresh=()=>({names:['Team Jamaica','Team USA'],scores:[0,0],team:0,round:1,used:[],filter:'All',duration:60,active:false,deadline:0,current:null,stats:[0,0,0],message:'Ready to play',goal:30,sound:true,first:'0',winner:null,lastTeam:null});
const singleWord=w=>typeof w==='string'&&/^\p{L}+$/u.test(w);
const validBank=bank=>Array.isArray(bank)&&bank.length>0&&new Set(bank.map(c=>Array.isArray(c)&&typeof c[1]==='string'?c[1].toLowerCase():null)).size===bank.length&&bank.every(c=>Array.isArray(c)&&Object.hasOwn(labels,c[0])&&singleWord(c[1])&&Array.isArray(c[2])&&c[2].length===5&&c[2].every(singleWord)&&new Set(c[2].map(w=>w.toLowerCase())).size===5&&!c[2].some(w=>w.toLowerCase()===c[1].toLowerCase()));
if(typeof BANK==='undefined'||!validBank(BANK)){$('notice').textContent='Card pack could not load. Reopen the game online to recover.';return;}
const validCard=n=>Number.isInteger(n)&&n>=0&&n<BANK.length;
const safeInteger=(n,fallback)=>Number.isSafeInteger(n)?n:fallback;
function restoreState(){
  const base=fresh();
  let saved;
  try{saved=JSON.parse(localStorage.getItem(KEY));}catch{return base;}
  if(!saved||typeof saved!=='object'||Array.isArray(saved))return base;
  const result={...base,...saved};
  result.names=base.names.map((v,i)=>Array.isArray(saved.names)&&typeof saved.names[i]==='string'&&saved.names[i].trim()?saved.names[i].trim().slice(0,24):v);
  result.scores=base.scores.map((v,i)=>safeInteger(Array.isArray(saved.scores)?saved.scores[i]:null,v));
  result.stats=base.stats.map((v,i)=>Math.max(0,safeInteger(Array.isArray(saved.stats)?saved.stats[i]:null,v)));
  result.used=Array.isArray(saved.used)?[...new Set(saved.used.filter(validCard))]:[];
  result.team=saved.team===1?1:0;
  result.round=Math.max(1,safeInteger(saved.round,base.round));
  result.filter=['All',...Object.keys(labels)].includes(saved.filter)?saved.filter:base.filter;
  result.duration=[30,60,90,120].includes(saved.duration)?saved.duration:base.duration;
  result.goal=[10,20,30,50].includes(saved.goal)?saved.goal:base.goal;
  result.first=['0','1','random'].includes(String(saved.first))?String(saved.first):base.first;
  result.sound=typeof saved.sound==='boolean'?saved.sound:base.sound;
  result.lastTeam=saved.lastTeam===0||saved.lastTeam===1?saved.lastTeam:null;
  result.winner=saved.winner===0||saved.winner===1?saved.winner:null;
  result.message=typeof saved.message==='string'?saved.message:base.message;
  result.active=saved.active===true&&validCard(saved.current)&&Number.isFinite(saved.deadline)&&saved.deadline>0&&result.winner===null;
  result.current=result.active?saved.current:null;
  result.deadline=result.active?saved.deadline:0;
  if(result.active&&!result.used.includes(result.current))result.used.push(result.current);
  if(saved.active===true&&!result.active)result.message='Saved game recovered. Start the next round.';
  return result;
}
let s=restoreState();
let storageOK=true;function notice(message){$('notice').textContent=message+(storageOK?'':' · progress cannot be saved on this device');}
let deck=[],audio,lastBeep=-1;function tone(freq=600,duration=.12){if(!s.sound)return;try{audio ||= new (window.AudioContext||window.webkitAudioContext)();audio.resume();const o=audio.createOscillator(),g=audio.createGain();o.frequency.value=freq;g.gain.value=.08;o.connect(g);g.connect(audio.destination);o.start();o.stop(audio.currentTime+duration)}catch{}}function save(){try{localStorage.setItem(KEY,JSON.stringify(s));storageOK=true}catch{storageOK=false;notice('Game ready');}}function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}function refill(){deck=shuffle(BANK.map((_,i)=>i).filter(i=>!s.used.includes(i)&&(s.filter==='All'||BANK[i][0]===s.filter)))}function render(){for(let i=0;i<2;i++){$('score'+i).textContent=s.scores[i];$('team'+i).classList.toggle('active',s.team===i);$('name'+i).disabled=s.active}for(const id of ['correct','skip','wrong','end'])$(id).disabled=!s.active;for(const id of ['start','filter','duration'])$(id).disabled=s.active;$('start').disabled=s.active||s.winner!==null;for(const id of ['first','toss'])$(id).disabled=s.active||s.round!==1||s.used.length>0;$('goal').disabled=s.active||s.round!==1;$('first').options[0].text=s.names[0];$('first').options[1].text=s.names[1];$('start').textContent=s.round===1?'Start round':'Start next round';$('status').textContent=`Round ${s.round} · ${BANK.length-s.used.length} cards remaining · ${s.names[s.team]}`;if(s.active&&s.current!==null){const c=BANK[s.current];$('cat').textContent=labels[c[0]].toUpperCase();$('target').textContent=c[1];$('forbid').replaceChildren(...c[2].map(w=>{const d=document.createElement('div');d.textContent=w;return d}))}else{$('cat').textContent=s.message;$('target').textContent=s.round===1?'Culture Clash':s.names[s.lastTeam??(1-s.team)];$('forbid').textContent=s.round===1?'Choose a clue giver and start the round.':`${s.stats[0]} correct · ${s.stats[1]} passed · ${s.stats[2]} taboo · ${s.stats[0]-s.stats[2]} points`;if(s.winner!==null){$('cat').textContent='WINNER!';$('target').textContent='🏆 '+s.names[s.winner];$('target').classList.add('celebrate')}else $('target').classList.remove('celebrate');}save();tick()}function finish(reason){if(!s.active)return;s.active=false;s.current=null;s.message=reason;s.lastTeam=s.team;s.team=1-s.team;s.round++;if(s.round%2===1&&Math.max(...s.scores)>=s.goal&&s.scores[0]!==s.scores[1])s.winner=s.scores[0]>s.scores[1]?0:1;tone(350,.45);render();applyPending()}function next(){if(!deck.length){finish('CATEGORY COMPLETE');return}s.current=deck.pop();s.used.push(s.current);render()}function tick(){const t=s.active?Math.max(0,Math.ceil((s.deadline-Date.now())/1000)):s.duration;$('clock').textContent=String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0');$('clock').style.color=s.active&&t<=10?'#ff8585':'';if(s.active&&t>0&&t<=5&&t!==lastBeep){lastBeep=t;tone(850)}if(s.active&&t===0)finish("TIME'S UP")}function mark(i){if(!s.active)return;if(Date.now()>=s.deadline){finish("TIME'S UP");return}tone([900,440,150][i]);s.stats[i]++;s.scores[s.team]+=[1,0,-1][i];next()}function settings(){for(let i=0;i<2;i++)$('name'+i).value=s.names[i];$('filter').value=s.filter;$('duration').value=s.duration;$('goal').value=s.goal;$('sound').checked=s.sound;$('first').value=s.first}for(let i=0;i<2;i++)$('name'+i).onchange=e=>{s.names[i]=e.target.value.trim()||`Team ${i+1}`;settings();render()};$('filter').onchange=e=>{s.filter=e.target.value;save()};$('duration').onchange=e=>{s.duration=Number(e.target.value);save();tick()};$('first').onchange=e=>{s.first=e.target.value;if(s.first!=='random')s.team=Number(s.first);render()};$('toss').onclick=()=>{s.team=s.first==='random'?Math.floor(Math.random()*2):Number(s.first);s.message=s.names[s.team]+' goes first';render()};$('goal').onchange=e=>{s.goal=Number(e.target.value);save()};$('sound').onchange=e=>{s.sound=e.target.checked;save();tone()};$('resetScores').onclick=()=>{if(confirm('Reset scores and restore cards, keeping settings?')){const {names,goal,sound,first,filter,duration}=s;s={...fresh(),names,goal,sound,first,filter,duration,team:first==='1'?1:0};settings();render();applyPending()}};$('start').onclick=()=>{if(s.winner!==null)return;if(s.round===1&&s.first==='random'&&!s.message.endsWith('goes first'))s.team=Math.floor(Math.random()*2);tone();lastBeep=-1;refill();if(!deck.length){$('cat').textContent='NO CARDS LEFT';$('target').textContent='Switch category or reset';return}s.active=true;s.stats=[0,0,0];s.deadline=Date.now()+s.duration*1000;next()};$('correct').onclick=()=>mark(0);$('skip').onclick=()=>mark(1);$('wrong').onclick=()=>mark(2);$('end').onclick=()=>finish('ROUND COMPLETE');$('reset').onclick=()=>{if(confirm('Reset scores and restore all cards?')){s=fresh();settings();render();applyPending()}};
var pendingReg=null, refreshPending=false, refreshing=false, postedWorker=null;
function applyPending(){
 if(s.active)return;
 if(refreshPending&&!refreshing){refreshing=true;save();location.reload();return;}
 if(pendingReg?.waiting&&postedWorker!==pendingReg.waiting){save();postedWorker=pendingReg.waiting;postedWorker.postMessage('SKIP_WAITING');}
}
notice('Game ready · checking offline support');settings();refill();render();setInterval(tick,200);
let promptEvent;window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();promptEvent=e;$('install').hidden=false});$('install').onclick=async()=>{if(promptEvent){await promptEvent.prompt();promptEvent=null;$('install').hidden=true}};window.addEventListener('appinstalled',()=>{$('install').hidden=true});if('serviceWorker'in navigator&&location.protocol!=='file:'){
 const sw=navigator.serviceWorker;let controller=sw.controller;
 sw.addEventListener('controllerchange',()=>{
  const next=sw.controller;if(!next)return;
  if(controller&&next!==controller){refreshPending=true;notice(s.active?'Update ready · applies after round':'Updating app…');applyPending();}
  controller=next;
 });
 sw.register('./service-worker.js',{updateViaCache:'none'}).then(reg=>{
  function offer(){if(reg.waiting&&sw.controller){pendingReg=reg;notice(s.active?'Update ready · applies after round':'Updating app…');applyPending();}}
  function monitor(){let worker=reg.installing;if(worker)worker.addEventListener('statechange',()=>{
   if(worker.state==='redundant'&&!sw.controller)notice('Game ready · offline setup failed. Reopen online to retry.');
   offer();
  });}
  offer();monitor();reg.addEventListener('updatefound',monitor);
  sw.ready.then(()=>{if(!pendingReg&&!refreshPending)notice('Offline ready · v1.3 · progress saved');});
  const check=()=>{if(navigator.onLine)reg.update().catch(()=>{});offer();};
  check();window.addEventListener('online',check);document.addEventListener('visibilitychange',()=>{if(!document.hidden)check()});setInterval(check,60000);
 }).catch(()=>notice('Game ready · offline setup failed. Reopen online to retry.'));
}else notice('Local preview · publish over HTTPS for offline mode.');
})();
