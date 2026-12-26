/* セーブデータ：検査・合体・端末保存・アカウント保存 */
if(typeof require!=='undefined'&&typeof module!=='undefined')Object.assign(globalThis,require('./core.js'));
const SAVE_KEY='tenun-sugoroku-v1',SAVE_BAK=SAVE_KEY+'-bak',SLOT_N=4; // slots[0..2]=手動 slots[3]=自動の控え
const num=(v,a,b,d=0)=>{v=Number(v);return Number.isFinite(v)?Math.max(a,Math.min(b,v)):d},int=(v,a,b,d)=>Math.round(num(v,a,b,d));

/* 壊れたデータや、よそから貼られたコードをそのまま使わないための検査。名前などは必ず config.js から取り直す */
function cleanGame(g){
 try{if(!g||typeof g!=='object')return null;const map=int(g.map,0,MAPS.length-1,-1),m=MAPS[map],N=buildBoard(map),b=BOSSES[m.boss];
  if(!Array.isArray(g.types)||g.types.length!==N.length||!g.types.every((t,i)=>Object.hasOwn(SPACES,t)&&(t==='S')===(N[i].t==='S'))||!Array.isArray(g.players)||g.players.length!==4)return null;
  const face=a=>Array.isArray(a)&&a.length===6?a.map(x=>int(x,-9,20)):null,ord=Array.isArray(g.order)?g.order.map(Number):[],tabOf=c=>o=>Object.fromEntries([...c.skills,c.ult].map(s=>s.key).filter(k=>o?.[k]).map(k=>[k,int(o[k],0,999)]));
  if([...ord].sort().join()!=='0,1,2,3')return null;
  const players=g.players.map((p,i)=>{const al=i===0||m.ex&&(i===1||i===2)?BOSSES.findIndex(x=>x.id===p.id&&!x.ex):-1,c=i===3?b:al>=0?BOSSES[al]:HEROES.find(h=>h.id===p.id);if(!c)throw 0;const tab=tabOf(i===3||al>=0?c:b);return{id:c.id,name:c.name,color:c.color,kind:al>=0&&i?'ally':['human','com','com','boss'][i],dice:face(p.dice)||[...c.dice],diceB:face(p.diceB),diceName:c.diceName,coins:int(p.coins,0,9999),stars:int(p.stars,0,99),items:(Array.isArray(p.items)?p.items:[]).filter(k=>Object.hasOwn(ITEMS,k)).slice(0,BALANCE.maxItems),pos:int(p.pos,0,N.length-1),walk:int(p.walk,0,9999),mg:int(p.mg,0,9999),mgWin:int(p.mgWin,0,999),luck:int(p.luck,0,999),slow:p.slow?1:0,half:p.half?1:0,poison:int(p.poison,0,9),shield:p.shield?1:0,cd:tab(p.cd),used:tab(p.used),side:p.side==='R'?'R':'B',iq:num(p.iq,0,1,.6),mini:num(p.mini,0,1,.46),...(i===3?{boss:m.boss}:al>=0?{boss:al}:{})}});
  const star=int(g.star,0,N.length-1,4);if(N[star].t==='S')return null;const max=int(g.max,5,20,15);
  return{v:1,id:int(g.id,0,9e15,0),map,mode:g.mode==='party'?'party':'story',hero:ROSTER.findIndex(h=>h.id===players[0].id),max,round:int(g.round,1,max+1,1),k:int(g.k,0,4),cur:int(g.cur,0,3),order:ord,players,types:[...g.types],star,boost:!!g.boost,phase:g.phase===0||g.phase===1?g.phase:null,...(m.gim?{gr:int(g.gr,0,99),zone:Array.isArray(g.zone)?g.zone.map(x=>int(x,0,N.length-1)):null,wind:int(g.wind,-5,5)}:{}),lastMini:int(g.lastMini,-1,3,-1),log:{ult:int(g.log?.ult,0,99),skills:{}}}}catch{return null}}
function cleanSettings(s){const o={...DEFAULTS,skills:{}};if(!s||typeof s!=='object')return o;
 if(TURNS.includes(s.turns))o.turns=s.turns;if([0,1,2].includes(s.diff))o.diff=s.diff;if(SPEEDS.some(x=>x[0]===s.speed))o.speed=s.speed;for(const k of['bgm','se','voice'])if(typeof s[k]==='boolean')o[k]=s[k];if(s.view==='2d')o.view='2d';if(Array.isArray(s.allies)&&s.allies.length===2&&s.allies[0]!==s.allies[1]&&s.allies.every(i=>Number.isInteger(i)&&BOSSES[i]&&!BOSSES[i].ex))o.allies=[...s.allies];else o.allies=[...DEFAULTS.allies];
 for(const b of BOSSES)for(const d of[...b.skills,b.ult]){const c=s.skills?.[b.id]?.[d.key];if(!c)continue;const r={};if(c.rate!=null)r.rate=num(c.rate,0,1,d.rate);if(c.uses!=null)r.uses=int(c.uses,0,99,d.uses);if(c.cd!=null)r.cd=int(c.cd,0,10,d.cd);(o.skills[b.id]??={})[d.key]=r}return o}
function cleanSave(r){if(!r||typeof r!=='object'||Array.isArray(r))return null;const T=v=>int(v,0,9e15,0),game=cleanGame(r.game),ex=!!r.game;
 return{cleared:int(r.cleared,0,5),empire:!!r.empire,ex:[0,1,2].map(i=>r.ex?.[i]?1:0),settings:cleanSettings(r.settings),sat:T(r.sat),game,gat:T(r.gat)||(ex?1:0),done:T(r.done),at:T(r.at),
  slots:Array.from({length:SLOT_N},(_,i)=>{const s=r.slots?.[i];if(!s||typeof s!=='object')return null;return{at:T(s.at),cleared:int(s.cleared,0,5),game:cleanGame(s.game)}})}}
const saveText=D=>JSON.stringify({cleared:D.cleared,empire:D.empire,ex:D.ex,settings:D.settings,sat:D.sat,game:D.game,gat:D.gat,done:D.done,at:D.at,slots:D.slots});
const keepOld=(D,g)=>{if(!g||g.id&&g.id===D.done)return;const o=D.slots[3];if(o&&o.at>=Date.now())return;D.slots[3]={at:Date.now(),cleared:D.cleared,game:g}};
/* 2つのセーブを合わせる。クリア状況は進んでいる方、対戦と設定は新しい方。押し出された別の対戦は「自動の控え」に残す */
function mergeSave(D,r,playing){
 D.cleared=Math.max(D.cleared,r.cleared);D.empire=D.empire||r.empire;D.ex=D.ex.map((x,i)=>x||r.ex[i]);D.at=Math.max(D.at,r.at);
 if(r.sat>D.sat){const s=D.settings;for(const k in s)delete s[k];Object.assign(s,r.settings);D.sat=r.sat}
 r.slots.forEach((s,i)=>{if(s&&(!D.slots[i]||s.at>D.slots[i].at))D.slots[i]=s});
 if(r.gat>D.gat){if(playing){if(r.game&&r.game.id!==D.game?.id)keepOld(D,r.game)}else{const old=D.game;D.game=r.game;D.gat=r.gat;D.done=r.done||D.done;if(old&&old.id!==r.game?.id)keepOld(D,old)}}
 return D}

const readLocal=()=>{for(const k of[SAVE_KEY,SAVE_BAK])try{const c=cleanSave(JSON.parse(localStorage.getItem(k)));if(c)return c}catch{}return null};
const writeLocal=t=>{try{const o=localStorage.getItem(SAVE_KEY);let ok=false;try{ok=!!cleanSave(JSON.parse(o))}catch{}if(ok&&o!==t)localStorage.setItem(SAVE_BAK,o);else if(!localStorage.getItem(SAVE_BAK))localStorage.setItem(SAVE_BAK,t);localStorage.setItem(SAVE_KEY,t);return localStorage.getItem(SAVE_KEY)===t}catch{return false}};

/* アカウント側（claude.ai のデータベース）。必ず一度読んで合体してから書く */
function makeCloud({text,remote,status}){
 let ref=null,ready=false,busy=false,dirty=false,tm=0,last='',fails=0,st='';const set=s=>{if(s!==st)status(st=s)};
 const push=async()=>{clearTimeout(tm);tm=0;if(!ready){dirty=true;return}if(busy){dirty=true;return}const t=text();if(t===last){dirty=false;set('ok');return}
  busy=true;dirty=false;set('wait');try{await ref.set({v:1,json:t});last=t;fails=0;set(dirty?'wait':'ok')}catch(e){dirty=true;fails++;if(['revoked','not_granted','invalid_argument','quota_exceeded','capability_disabled','capability_removed'].includes(e?.code)){ready=false;set('local')}else set('retry')}
  busy=false;if(dirty&&ready)later(Math.min(60000,1500*2**fails))};
 const later=(ms=1200)=>{if(ready){if(!tm)set(fails?'retry':'wait');clearTimeout(tm);tm=setTimeout(push,ms)}};
 (async()=>{set('load');try{const C=window.claude;if(!C?.use)return set('local');const[db,user]=await Promise.all([C.use('db'),C.use('user')]);const id=db&&user?await user.id():null;if(!id)return set('local');
   ref=db.doc('data/users/'+id+'/save');const slow=setTimeout(()=>{if(!ready)set('retry')},10000);
   ref.onSnapshot(s=>{if(s.metadata.fromCache||s.metadata.hasPendingWrites)return;clearTimeout(slow);const j=s.exists?s.data()?.json:null,first=!ready;ready=true;if(j===last&&!first)return;let c=null;if(j)try{c=cleanSave(JSON.parse(j))}catch{}
     last=j||'';if(c)remote(c,first);if(first||text()!==last)later(first?50:1200);else set('ok')},()=>{ready=false;clearTimeout(slow);set('local')})}catch{set('local')}})();
 return{later:()=>{dirty=true;later()},now:push,get state(){return st}}}
/* 持ち出し用のコード */
const encodeSave=t=>'TENUN1.'+btoa(String.fromCharCode(...new TextEncoder().encode(t)));
const decodeSave=c=>{try{const m=String(c).replace(/\s/g,'').match(/^TENUN1\.([A-Za-z0-9+/=]+)$/);return m?cleanSave(JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(m[1]),x=>x.charCodeAt(0))))):null}catch{return null}};
if(typeof module!=='undefined')module.exports={cleanSave,cleanGame,mergeSave,saveText,encodeSave,decodeSave};
