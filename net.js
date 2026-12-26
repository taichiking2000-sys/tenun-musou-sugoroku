/* オンライン対戦の通信。全員が同じ種で同じ試合を計算し、「選んだこと」だけを記録(log)として共有する。
   記録に書けるのは進行役1人だけ。進行役が消えたら、残った人が最も長い記録を引きついで続ける */
const NET={ask:40,ready:20,turnSpeed:1,beat:2,gone:9,max:4,behind:8};
const cleanNick=s=>(typeof s==='string'?s:'').replace(/[<>&"'`\\\p{C}]/gu,'').trim().slice(0,8)||'ゲスト';
const cleanCode=s=>/^\d{4}$/.test(s)?s:null,tokOk=t=>typeof t==='string'&&/^[a-z0-9]{8}$/.test(t);
/* ほかの人から届くデータは、必ず検査してから使う */
function cleanStart(s){const z=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b;
 if(!s||!z(s.id,1,9e15)||!z(s.s,0,4294967295)||!z(s.m,0,MAPS.length-1)||!TURNS.includes(s.t)||!z(s.d,0,2)||!Array.isArray(s.p)||!s.p.length||s.p.length>NET.max)return null;
 const p=s.p.map(x=>x&&tokOk(x.k)&&z(x.c,0,ROSTER.length-1)?{k:x.k,n:cleanNick(x.n),c:x.c,...(s.f===1?{g:x.g===1?1:0}:{})}:null);
 if(s.f===1&&[0,1].some(t=>p.filter(x=>x?.g===t).length>2))return null;
 return p.includes(null)||new Set(p.map(x=>x.c)).size<p.length||new Set(p.map(x=>x.k)).size<p.length?null:{id:s.id,s:s.s,m:s.m,t:s.t,d:s.d,f:s.f===1?1:0,p}}
const LOGRE=/^((-?\d{1,6}|\*|[01][a-z0-9]{1,7})\.)*$/;
const sumOf=G=>{let h=7;for(const c of JSON.stringify([G.round,G.k,G.star,G.types.join(''),G.players.map(p=>[p.pos,p.coins,p.stars,p.items,p.half,p.slow,p.poison,p.shield])]))h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;return h.toString(36)};

/* GitHub Pages用フォールバック: window.claude が無い公開ページでは PeerJS で部屋をつなぐ。
   部屋番号のホストが中継役になり、全員の presence を配る。募集中一覧は公開ページでは出ない（番号で入る方式のみ）。 */
function loadPeerJs(){return new Promise((res,rej)=>{if(window.Peer)return res();const s=document.createElement('script');s.src='https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js';s.onload=()=>window.Peer?res():rej(new Error('peerjs'));s.onerror=()=>rej(new Error('peerjs'));document.head.append(s)})}
async function makePeerRoom(){
 await loadPeerJs();
 const hostId=code=>'tenun-musou-sugoroku-room-'+code;
 const rndId=()=>'tenun-guest-'+Math.random().toString(36).slice(2,10);
 function makeLobby(peer,isHost,hostConn){
  let mine={},snap=new Map(),cbs=new Set(),closed=false;
  const conns=new Map(); // host: connId -> {conn,presence,updatedAt}
  const stamp=(id,presence)=>{const key=JSON.stringify(presence),old=snap.get(id);snap.set(id,{peer:id,kind:'viewer',sameTab:id===peer.id,updatedAt:old&&old.key===key?old.updatedAt:Date.now(),key,presence})};
  const emit=()=>cbs.forEach(f=>{try{f()}catch{}});
  const list=()=>[...snap.values()].map(({key,...p})=>p);
  const broadcast=()=>{if(!isHost)return;const msg={t:'snap',peers:list().map(p=>({peer:p.peer,presence:p.presence}))};conns.forEach(({conn})=>{try{conn.send(msg)}catch{}})};
  const applySnap=peers=>{const seen=new Set();for(const p of peers||[]){if(!p||typeof p.peer!=='string'||!p.presence||typeof p.presence!=='object')continue;seen.add(p.peer);stamp(p.peer,p.peer===peer.id?mine:p.presence)}for(const id of [...snap.keys()])if(!seen.has(id)&&id!==peer.id)snap.delete(id);stamp(peer.id,mine);emit()};
  stamp(peer.id,mine);
  if(isHost){
   peer.on('connection',conn=>{
    conns.set(conn.peer,{conn,presence:{},updatedAt:Date.now()});
    conn.on('data',d=>{if(d&&d.t==='presence'&&d.presence&&typeof d.presence==='object'){const e=conns.get(conn.peer);if(e){e.presence={...e.presence,...d.presence};stamp(conn.peer,e.presence);broadcast();emit()}}});
    conn.on('close',()=>{conns.delete(conn.peer);snap.delete(conn.peer);broadcast();emit()});
    conn.on('error',()=>{conns.delete(conn.peer);snap.delete(conn.peer);broadcast();emit()});
    const send0=()=>{try{conn.send({t:'snap',peers:list().map(p=>({peer:p.peer,presence:p.presence}))})}catch{}};
    if(conn.open)send0();else conn.on('open',send0);
   });
  }else{
   hostConn.on('data',d=>{if(d&&d.t==='snap')applySnap(d.peers)});
   hostConn.on('close',()=>emit());hostConn.on('error',()=>emit());
  }
  return{
   peers:list,
   connected:()=>!closed&&!peer.disconnected&&!peer.destroyed&&(isHost||!!hostConn?.open),
   async presence(p){mine={...mine,...p};stamp(peer.id,mine);
    if(isHost){broadcast()}else{try{hostConn.send({t:'presence',presence:p})}catch{}}
    emit()},
   onPeers(cb){cbs.add(cb);return()=>cbs.delete(cb)},
   async leave(){closed=true;try{hostConn?.close()}catch{}conns.forEach(({conn})=>{try{conn.close()}catch{}});try{peer.destroy()}catch{}}
  };
 }
 function tryGuest(code){return new Promise(resolve=>{
  const peer=new window.Peer(rndId());let done=false;
  const finish=v=>{if(done)return;done=true;clearTimeout(timer);if(!v){try{peer.destroy()}catch{}}resolve(v)};
  const timer=setTimeout(()=>finish(null),3500);
  peer.on('error',()=>finish(null));
  peer.on('open',()=>{const conn=peer.connect(hostId(code),{reliable:true});
   conn.on('open',()=>{const lobby=makeLobby(peer,false,conn);
    const wait=setTimeout(()=>finish(lobby),1200);
    conn.on('data',d=>{if(d&&d.t==='snap'){clearTimeout(wait);finish(lobby)}});
   });
   conn.on('error',()=>finish(null));
  });
 })}
 function tryHost(code){return new Promise(resolve=>{
  const peer=new window.Peer(hostId(code));let done=false;
  const finish=v=>{if(done)return;done=true;clearTimeout(timer);if(!v){try{peer.destroy()}catch{}}resolve(v)};
  const timer=setTimeout(()=>finish(null),5000);
  peer.on('error',()=>finish(null));
  peer.on('open',()=>finish(makeLobby(peer,true,null)));
 })}
 return{
  peers:()=>[],
  async presence(){},
  onConnection(cb){cb(true);return()=>{}},
  onPeers(){return()=>{}},
  async join(room){const code=String(room).replace(/^h-/,'');
   const guest=await tryGuest(code);if(guest)return guest;
   const host=await tryHost(code);if(host)return host;
   const again=await tryGuest(code);if(again)return again;
   throw new Error('peer-unavailable');
  }
 };
}

function makeNet(cb){
 let R=null,L=null,code=null,state='load',g=null,done=0,off=[],last=Date.now(),hold=0,beat=0,b=0,down=0,liveAt=0,pub='',open=null;
 const now=()=>Date.now(),rnd=n=>Math.floor(Math.random()*n),mk=()=>Array.from({length:8},()=>'abcdefghjkmnpqrstuvwxyz23456789'[rnd(31)]).join('');
 const get=(s,k)=>{try{return s().getItem(k)}catch{return null}},put=(s,k,v)=>{try{s().setItem(k,v)}catch{}},SS=()=>sessionStorage,LS=()=>localStorage;
 const me={n:cleanNick(get(LS,'tenun-nick')||'プレイヤー'),c:0,k:null,j:0,h:0,g:0,cfg:{m:0,t:15,d:1,f:0}};
 const say=p=>L?.presence(p).catch(()=>{});
 const peers=()=>L?L.peers().filter(p=>p.kind==='viewer'&&tokOk(p.presence.k)):[];
 /* --- ロビー --- */
 const order=()=>{const seen=new Set();return peers().filter(p=>p.presence.w).sort((a,b)=>(b.presence.h?1:0)-(a.presence.h?1:0)||(+a.presence.j||0)-(+b.presence.j||0)||(a.peer<b.peer?-1:1)).filter(p=>!seen.has(p.presence.k)&&seen.add(p.presence.k)).map((p,i)=>({me:p.sameTab,host:!i,n:cleanNick(p.presence.n),c:Number.isInteger(p.presence.c)&&ROSTER[p.presence.c]?p.presence.c:0,k:p.presence.k,g:p.presence.g===1?1:0,cfg:p.presence.cfg}))};
 /* 2on2の組分け。希望どおりに入れ、2人埋まったら反対側へ */
 const teamsOf=o=>{const n=[0,0];return o.slice(0,NET.max).map(x=>{const t=n[x.g]<2?x.g:1-x.g;n[t]++;return t})};
 const cfgOf=o=>{const c=o[0]?.cfg||{};return{f:c.f===1?1:0,m:MAPS[c.m]?c.m:0,t:TURNS.includes(c.t)?c.t:15,d:[0,1,2].includes(c.d)?c.d:1,pub:c.pub!==0}};
 const listed=()=>{const o=order();const v=L&&!g&&o[0]?.me&&me.cfg.pub!==0?{c:code,n:o.length,m:me.cfg.m,o:me.n,f:me.cfg.f}:null,s=JSON.stringify(v);if(s!==open){open=s;R?.presence({open:v}).catch(()=>{})}};
 /* --- 対戦 --- */
 const mates=()=>peers().map(p=>({p,q:p.presence,s:g.st.p.findIndex(x=>x.k===p.presence.k)})).filter(x=>x.s>=0&&!x.p.sameTab&&x.s!==g.seat&&x.q.st?.id===g.st.id);
 const alive=x=>now()-x.p.updatedAt<NET.gone*1000;
 const seatPeer=s=>mates().filter(x=>x.s===s).sort((a,b)=>b.p.updatedAt-a.p.updatedAt)[0];
 const present=s=>s===g.seat||!!(x=>x&&alive(x))(seatPeer(s));
 const logOf=q=>typeof q.l==='string'&&LOGRE.test(q.l)?q.l:'';
 const setLog=l=>{g.l=l;g.a=l?l.slice(0,-1).split('.'):[]};
 const publish=()=>{const s=g.e+g.l;if(s!==pub){pub=s;say({l:g.l,e:g.e})}};
 function begin(st,first){const seat=st.p.findIndex(x=>x.k===me.k);if(seat<0)return;g={st,seat,e:first?1:0,l:'',a:[],q:0,used:0,pend:[],fast:false,top:0,re:0};
  if(!first)for(const x of mates()){const l=logOf(x.q);if(l.length>g.l.length)setLog(l)}
  pub='';hold=first?0:now()+3000;say({w:null,h:null,st,l:g.l,e:g.e,i:null,v:null});listed();cb.start(st,seat)}
 function settle(){for(const p of g.pend.splice(0)){if(g.a[p.k]===undefined)g.pend.push(p);else{g.used=Math.max(g.used,p.k+1);p.r(g.a[p.k])}}}
 /* 自分だけ別の進み方をしていたら、進行役の記録から同じ試合を最初から組み立て直す（演出は飛ばす） */
 function resync(l){const st=g.st;if(++g.re>5)return cb.lost('sync');Object.assign(g,{q:0,used:0,pend:[],fast:false,in:null,e:0});setLog(l);publish();say({i:null,v:null});cb.start(st,g.seat)}
 function game(){const M=mates(),A=M.filter(alive);g.top=Math.max(g.top,g.e,...M.map(x=>+x.q.e||0));
  const hs=[...A.filter(x=>+x.q.e===g.top).map(x=>x.s),...(g.e===g.top?[g.seat]:[])].sort((a,b)=>a-b),H=hs[0];
  const ready=L.connected()&&now()>hold;
  if(H===undefined&&ready){if([g.seat,...A.map(x=>x.s)].sort((a,b)=>a-b)[0]===g.seat){for(const x of M){const l=logOf(x.q);if(l.startsWith(g.l)&&l.length>g.l.length)setLog(l)}g.e=g.top+1;g.top=g.e}}
  else if(H!==undefined&&H!==g.seat){const l=logOf(A.find(x=>x.s===H&&+x.q.e===g.top).q);
   if(l.startsWith(g.l)){if(l!==g.l)setLog(l)}else if(!g.l.startsWith(l)){const a=l.slice(0,-1).split('.');if(g.a.slice(0,g.used).some((v,i)=>a[i]!==v))return resync(l);setLog(l)}}
  if(H===g.seat&&ready)for(;;){const p=g.pend.find(p=>p.k===g.a.length);if(!p)break;let v;
    if(p.make)v=p.make();else{const x=p.s===g.seat?null:seatPeer(p.s),i=p.s===g.seat?g.in:x?.q.i;
     if(Array.isArray(i)&&i[0]===p.k&&/^(-?\d{1,6}|\*)$/.test(String(i[1])))v=String(i[1]);else if(!present(p.s)||now()>p.end)v='*'}
    if(v===undefined)break;setLog(g.l+v+'.');settle()}
  settle();publish()}
 function check(){if(!L)return;if(g)return game();
  for(const p of peers()){const st=p.sameTab?null:cleanStart(p.presence.st);if(st&&st.id!==done&&st.p.some(x=>x.k===me.k))return begin(st,false)}
  const o=order();if(o.length&&!peers().some(p=>p.presence.w&&p.presence.h)){if(o[0].me&&now()-me.j>2500){me.h=1;say({h:1,cfg:me.cfg})}}
  listed();cb.lobby()}
 setInterval(()=>{const t=now();if(t-last>4000)hold=t+3000;last=t;if(!L)return;if(t-beat>NET.beat*1000&&!document.hidden){beat=t;say({b:b=(b+1)%1000})}
  const c=L.connected();if(c)down=0;else down||=t;const d=!!down&&t-down>2000;if(d!==N.down){N.down=d;cb.net(d)}if(g)game();else if(me.j&&!me.h)check()},200);
 function quit(){off.forEach(f=>f());off=[];g=null;const l=L;L=null;code=null;me.h=0;me.j=0;listed();l?.leave().catch(()=>{})}
 const sleep=t=>new Promise(r=>setTimeout(r,t));
 async function enter(c,create){if(!R)throw 'off';quit();const l=await R.join('h-'+c);L=l;code=c;await sleep(1600);if(L!==l)throw 'cancel';
  const oth=peers().filter(p=>!p.sameTab);if(create&&oth.length){quit();return false}
  const s0=get(SS,'tenun-tok'),s1=get(LS,'tenun-tok');me.k=tokOk(s0)?s0:tokOk(s1)&&!oth.some(p=>p.presence.k===s1)?s1:mk();
  if(!create){if(!oth.length){quit();throw 'none'}const st=oth.map(p=>cleanStart(p.presence.st)).filter(Boolean),mine=st.find(s=>s.p.some(x=>x.k===me.k)&&s.id!==done);
   if(!mine&&st.length&&!oth.some(p=>p.presence.w)){quit();throw 'busy'}if(!mine&&order().length>=NET.max){quit();throw 'full'}}
  put(SS,'tenun-tok',me.k);put(LS,'tenun-tok',me.k);put(LS,'tenun-room',c);me.j=now();me.h=create?1:0;
  if(!create){const u=order().map(x=>x.c);if(u.includes(me.c))me.c=[0,1,2,3].find(i=>!u.includes(i))??0}
  off.push(l.onPeers(()=>check(),e=>{if(L===l)cb.lost(e.code)}));beat=now();
  {const o=order().filter(x=>!x.me),t=teamsOf(o);me.g=t.filter(x=>x===0).length<=t.filter(x=>x===1).length?0:1}
  say({k:me.k,g:me.g,n:me.n,c:me.c,j:me.j,w:1,h:me.h||null,cfg:me.cfg,b:0});return true}
 const N={down:false,me,get state(){return state},get code(){return code},get room(){return get(LS,'tenun-room')||''},get game(){return g},order,cfg:()=>cfgOf(order()),leave:quit,
  async init(){try{const r=await window.claude?.use?.('room');if(r){R=r;r.onConnection(c=>{if(state!=='dead'){state=c?'ok':'load';cb.state()}},()=>{state='dead';cb.state()});r.onPeers(()=>cb.list(),()=>{});return}R=await makePeerRoom();state='ok';cb.state()}catch{state='off';cb.state()}},
  open:()=>R?R.peers().filter(p=>!p.sameTab).map(p=>p.presence.open).filter(o=>o&&cleanCode(o.c)&&MAPS[o.m]&&o.n>0&&o.n<NET.max).map(o=>({c:o.c,m:o.m,f:o.f===1?1:0,n:Math.floor(o.n),o:cleanNick(o.o)})).slice(0,8):[],
  async create(){for(let i=0;i<6;i++)if(await enter(String(1000+rnd(9000)),true))return;throw 'busy'},join:c=>enter(c,false),
  nick(v){me.n=cleanNick(v);put(LS,'tenun-nick',me.n);say({n:me.n})},side(g){me.g=g;say({g})},teams:()=>teamsOf(order()),pick(c){me.c=c;say({c})},conf(c){Object.assign(me.cfg,c);say({cfg:{...me.cfg}});listed()},
  start(){const o=order(),c=cfgOf(o),used=new Set(),ban=MAPS[c.m].boss+4;if(!o[0]?.me||o.length<2)return;
   const tm=teamsOf(o),p=o.slice(0,NET.max).map((x,j)=>{let k=x.c;if(k===ban||used.has(k))k=[0,1,2,3].find(i=>!used.has(i)&&!o.some(y=>y!==x&&y.c===i))??[0,1,2,3].find(i=>!used.has(i));used.add(k);return{k:x.k,n:x.n,c:k,...(c.f?{g:tm[j]}:{})}});
   begin({id:now(),s:rnd(4294967296),m:c.m,t:c.t,d:c.d,f:c.f,p},true)},
  finish(){if(!g)return;done=g.st.id;g=null;me.j=now();me.h=0;say({w:1,h:null,j:me.j,c:me.c,g:me.g,st:null,l:null,e:null,i:null,v:null});check()},
  /* 次の記録を1つ受け取る。s=席、make=進行役が自分で決める値 */
  take(s,sec,make){if(!g)return{k:-1,p:new Promise(()=>{}),known:false};const k=g.q++;let r;const p=new Promise(f=>r=f);if(g.a[k]===undefined&&g.fast){g.fast=false;cb.caught()}g.pend.push({k,s,make,r,end:now()+sec*1000});const known=g.a[k]!==undefined;queueMicrotask(()=>g&&game());return{k,p,known}},
  submit(k,v){if(!g)return;g.in=[k,String(v)];say({i:g.in});game()},
  live(k,v){if(!g||now()-liveAt<120)return;liveAt=now();say({v:[k,...v]})},
  peek(s,k){const v=g&&seatPeer(s)?.q.v;return Array.isArray(v)&&v[0]===k&&v.length<6&&v.every(Number.isFinite)?v.slice(1):null},
  here:s=>!!g&&present(s),resync(){if(g)resync(g.l)},
  fast(){if(!g)return false;if(!g.fast&&g.a.length-g.q>NET.behind)g.fast=true;return g.fast}};
 return N}
if(typeof module!=='undefined')module.exports={cleanStart,cleanNick,sumOf,LOGRE};
