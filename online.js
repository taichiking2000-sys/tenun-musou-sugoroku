/* オンライン対戦（PeerJS・ホスト権威型）— 追加モジュール。本体（core.js/ui.js）には最小限のフックだけで接続する。
   仕組み：
   - ホストが Match（ゲームロジック全体）を実行する。状態が変わるたび（ui.save＝毎ターンの区切り、hud、turnStart）に
     シリアライズ可能なゲーム状態 G のスナップショットを全ゲストへ配信し、演出（banner/say/skill/サイコロ/移動など）は
     イベントとして送る。ゲストは受信した状態を既存の描画（spectate/syncState）で表示する。
   - ゲストは自分のターンにだけ操作できる。選択（サイコロ選択・振る・アイテム使用・対象選択・宝箱3択など）は
     「何番目の選択肢か」だけをホストへ送り、ホストが元の選択肢で実行する。他人のターンやCOM/ボスのターンは表示のみ。
   - ミニゲームは第1版としてホスト側でのみ実行し、結果（miniResult）だけを全員に配信・表示する。
     ゲストはミニゲームを操作できない。ゲストの参加者はホスト側で自動プレイ（miniAuto）として処理する。
   - ゲストが切断したら、その枠は COM（p.auto）に切り替えて対戦を続行する。ホストが切断したらゲストに通知する。
   - オンライン対戦中はローカルセーブ（オートセーブ）を行わない（途中再開はオフライン専用）。セーブ形式は変更しない。 */
{
const $=i=>document.getElementById(i),clone=o=>JSON.parse(JSON.stringify(o));
const PREFIX='tenun-musou-',CHARS='ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const newCode=()=>Array.from({length:5},()=>CHARS[Math.floor(Math.random()*CHARS.length)]).join('');
const ON={role:null,peer:null,code:null,conn:null,guests:[],started:false,G:null,mySlot:0,pending:new Map(),seq:0,evQ:Promise.resolve(),cardTk:0};

/* ===== 画面部品 ===== */
const ov=document.createElement('section');ov.hidden=true;
ov.style.cssText='position:fixed;inset:0;z-index:40;background:#1a080cd9;display:grid;place-items:center;padding:14px;overflow:auto';
document.body.appendChild(ov);
const card=h=>{ov.innerHTML=`<div class="card">${h}</div>`;ov.hidden=false};
const hideOv=()=>{ov.hidden=true;ov.innerHTML=''};
const waitOv=document.createElement('div');waitOv.hidden=true;
waitOv.style.cssText='position:fixed;inset:0;z-index:16;background:#5c0a12d9;display:grid;place-items:center;color:#fff;font:400 clamp(20px,5vw,28px) "Reggae One",sans-serif;text-align:center;padding:20px';
waitOv.textContent='ミニゲーム中…ホストの画面で対戦しています';document.body.appendChild(waitOv);
const errCard=t=>{card(`<h2>オンライン対戦</h2><p style="text-align:center">${t}</p><button class="pri" id="onBk">タイトルへもどる</button>`);$('onBk').onclick=()=>{teardown();hideOv()}};
function teardown(){try{ON.peer?.destroy()}catch{}ON.role=null;ON.peer=null;ON.conn=null;ON.guests=[];ON.started=false;ON.G=null;ON.mySlot=0;ON.pending.clear();waitOv.hidden=true}
const broadcast=m=>ON.guests.forEach(g=>{try{g.conn.open&&g.conn.send(m)}catch{}});

/* ===== ホスト：ゲストの選択を元の選択肢に変換して実行するUI ===== */
function makeNetUI(G){
 const real=window.TENUN.ui,P=p=>G.players.indexOf(p);let last=0;
 const sync=f=>{const n=Date.now();if(!f&&n-last<200)return;last=n;broadcast({type:'sync',G:clone(G)})};
 const ev=(name,args)=>broadcast({type:'ev',name,args});
 const guestOf=p=>{const g=ON.guests.find(g=>g.slot===P(p));return g&&g.conn.open?g:null};
 /* ゲストへ質問し、返ってきた番号で完了する。切断・180秒無応答なら先頭の選択肢で進め、その枠はCOM化する */
 const remote=(p,msg)=>new Promise(res=>{const g=guestOf(p);if(!g){res(0);return}
  const id='q'+(++ON.seq),done=v=>{clearTimeout(to);if(ON.pending.delete(id))res(v)};
  const to=setTimeout(()=>{p.auto=true;done(0)},180000);
  ON.pending.set(id,{slot:g.slot,done});try{g.conn.send({...msg,id})}catch{done(0)}});
 const v={};
 const fwd=(k,ser)=>{v[k]=(...a)=>{const r=real.v[k](...a);ev('v:'+k,ser?ser(a):a);if(['roll','hop','warp','star'].includes(k))sync(true);return r}};
 fwd('roll');fwd('hop');fwd('warp');fwd('star');fwd('fx');fwd('mark');fwd('settle');fwd('focus');fwd('zone');
 fwd('tiles',a=>[a[0],a[1]||null]);
 ['build','fit','pause','overview','setFollow','isOver','boost','night'].forEach(k=>{v[k]=(...a)=>real.v[k](...a)});
 return{v,
  hud(){real.hud();sync(false)},
  save(){sync(true)}, /* オンライン中はローカルセーブしない（同期専用） */
  async banner(t,s,c){ev('banner',[t,s,c]);return real.banner(t,s,c)},
  async say(p,k){ev('say',[P(p),k]);return real.say(p,k)},
  async skill(p,s){ev('skill',[P(p),s.key]);return real.skill(p,s)},
  async cutin(p,u){ev('cutin',[P(p),u.key]);return real.cutin(p,u)},
  async turnStart(p,i){ev('turnStart',[P(p),i]);sync(true);return real.turnStart(p,i)},
  ask(p,t,o){if(!guestOf(p)||p.auto)return real.ask(p,t,o);
   return remote(p,{type:'ask',p:P(p),title:t,options:o.map(x=>({label:x.label,sub:x.sub||'',faces:x.faces||null,fb:x.fb||null,item:x.item||null,who:x.who?P(x.who):null,go:x.go?1:0,rainbow:x.rainbow?1:0}))}).then(i=>o[Math.min(i,o.length-1)].v)},
  steps(n){ev('steps',[n]);real.steps(n)},
  chest(p,pool,auto){if(auto!=null)return real.chest(p,pool,auto);
   if(!guestOf(p)||p.auto)return real.chest(p,pool,null);
   return remote(p,{type:'chest',pool}).then(i=>Math.min(i,pool.length-1))},
  async gotStar(p){ev('gotStar',[P(p)]);return real.gotStar(p)},
  async boost(){ev('boost',[]);return real.boost()},
  async phase(n){ev('phase',[n]);return real.phase(n)},
  async bonus(t,d,w){ev('bonus',[t,d,w.map(x=>P(x))]);return real.bonus(t,d,w)},
  /* ミニゲームはホスト側でのみ実行する（第1版）。ゲスト参加者は一時的にCOM扱いにして自動プレイさせ、結果だけ配信する */
  async mini(g,pl,t,sides,note){ev('miniWait',[g,t]);const ch=[];pl.forEach(p=>{if(guestOf(p)){ch.push([p,p.kind]);p.kind='com'}});
   try{return await real.mini(g,pl,t,sides,note)}finally{ch.forEach(([p,k])=>p.kind=k)}},
  async miniResult(g,t,rows,fmt){ev('miniResult',[g,t,rows.map(r=>({p:P(r.p),s:r.s,got:r.got,win:r.win})),fmt]);return real.miniResult(g,t,rows,fmt)}}}

function hostData(g,m){
 if(m?.type==='answer'){const pd=ON.pending.get(m.id);if(pd&&pd.slot===g.slot)pd.done(Math.max(0,m.v|0))}}
function hostGuestGone(g){
 const i=ON.guests.indexOf(g);if(i>=0&&!ON.started)ON.guests.splice(i,1);
 if(ON.started&&ON.G){const p=ON.G.players[g.slot];if(p)p.auto=true; /* 切断したゲストの枠はCOMに切り替えて続行 */
  ON.pending.forEach(pd=>{if(pd.slot===g.slot)pd.done(0)});broadcast({type:'sync',G:clone(ON.G)})}
 updateLobby()}
function onConn(conn){
 conn.on('open',()=>{
  if(ON.started||ON.guests.length>=2){try{conn.send({type:'full'})}catch{}setTimeout(()=>{try{conn.close()}catch{}},300);return}
  const g={conn,slot:0};ON.guests.push(g);updateLobby()});
 conn.on('data',m=>{const g=ON.guests.find(x=>x.conn===conn);if(g)hostData(g,m)});
 conn.on('close',()=>{const g=ON.guests.find(x=>x.conn===conn);if(g)hostGuestGone(g)})}
function updateLobby(){const el=$('onList');if(!el)return;
 el.innerHTML=ON.guests.map((_,i)=>`<p style="font-size:14px">プレイヤー${i+2}：ゲスト参加済み</p>`).join('')||'<p style="font-size:14px">ゲストを待っています…（1人でも始められます）</p>'}
function hostLobby(){
 card(`<h2>オンライン対戦</h2><p style="text-align:center">ルームコード<br><b style="font-size:32px;letter-spacing:.18em">${ON.code}</b></p><p style="font-size:14px;font-weight:500">友達はタイトルの「オンライン対戦」→「ルームに入る」で、このコードを入力してください。参加できるゲストは2人まで（残りの枠はCOMとボス）。マップとキャラクターの選択はホストが行います。</p><div id="onList"></div><button class="pri" id="onGo">このメンバーで対戦設定へ</button><button id="onDis">解散する</button>`);
 updateLobby();
 $('onDis').onclick=()=>{teardown();hideOv()};
 $('onGo').onclick=()=>{hideOv();window.TENUN.setStartHook(G=>hostStart(G));$('bPa').click()}}
function hostStart(G){
 ON.started=true;ON.G=G;
 ON.guests.forEach((g,i)=>{g.slot=i+1;const p=G.players[g.slot];if(p){p.kind='human';p.net=g.slot}}); /* ゲスト枠はCOMのかわりに人間として扱う。iq/miniは切断時のCOM代行用に残す */
 ON.guests.forEach(g=>{try{g.conn.send({type:'start',G:clone(G),slot:g.slot})}catch{}});
 window.TENUN.startNet(G,{ui:makeNetUI(G),onResult:r=>{broadcast({type:'result',rows:r.rows.map(x=>({p:G.players.indexOf(x.p),rank:x.rank}))});ON.started=false}})}
function createRoom(){
 if(typeof Peer==='undefined'){errCard('通信ライブラリ（PeerJS）を読み込めませんでした。ネット接続を確認してください。');return}
 teardown();ON.role='host';ON.code=newCode();
 card(`<h2>オンライン対戦</h2><p style="text-align:center">ルームを作成中…</p>`);
 const mk=()=>{ON.peer=new Peer(PREFIX+ON.code);
  ON.peer.on('open',()=>hostLobby());
  ON.peer.on('connection',onConn);
  ON.peer.on('error',e=>{if(e.type==='unavailable-id'){try{ON.peer.destroy()}catch{}ON.code=newCode();mk()}else errCard('ルームを作成できませんでした（'+e.type+'）。')})};
 mk()}

/* ===== ゲスト ===== */
const relabel=G=>G.players.forEach((p,i)=>{if(p.net!=null&&i!==ON.mySlot)p.kind='com'}); /* 自分以外の人間枠は表示上COM扱い（「あなたの番」誤表示防止） */
function hostGone(){
 if(!ON.G){errCard('ホストに接続できませんでした。');return}
 waitOv.hidden=true;
 card(`<h2>オンライン対戦</h2><p style="text-align:center">ホストが切断しました。</p><button class="pri" id="onBk">タイトルへもどる</button>`);
 $('onBk').onclick=()=>{teardown();hideOv();window.TENUN.toTitle()}}
function guestAsk(m){
 ON.cardTk++;const G=ON.G;if(!G||!ON.conn)return;
 const o=m.options.map((x,i)=>({label:x.label,sub:x.sub||undefined,faces:x.faces||undefined,fb:x.fb||undefined,item:x.item||undefined,who:x.who!=null?G.players[x.who]:undefined,go:x.go||undefined,rainbow:x.rainbow||undefined,v:i}));
 window.TENUN.ui.ask(G.players[m.p],m.title,o).then(v=>{try{ON.conn.send({type:'answer',id:m.id,v})}catch{}})}
function guestChest(m){
 ON.cardTk++;const G=ON.G;if(!G||!ON.conn)return;
 window.TENUN.ui.chest(G.players[ON.mySlot],m.pool,null).then(k=>{try{ON.conn.send({type:'answer',id:m.id,v:k})}catch{}})}
function applyEv(name,args){
 const T=window.TENUN,G=ON.G,ui=T.ui;if(!G)return;const P=i=>G.players[i];
 switch(name){
  case 'banner':return ui.banner(...args);
  case 'say':return ui.say(P(args[0]),args[1]);
  case 'skill':{const p=P(args[0]),b=p&&BOSSES[p.boss],s=b&&[...b.skills,b.ult].find(x=>x.key===args[1]);return s?ui.skill(p,s):undefined}
  case 'cutin':{const p=P(args[0]),b=p&&BOSSES[p.boss],u=b&&[...b.skills,b.ult].find(x=>x.key===args[1]);return u?ui.cutin(p,u):undefined}
  case 'turnStart':return ui.turnStart(P(args[0]),args[1]);
  case 'steps':ui.steps(args[0]);return;
  case 'gotStar':return ui.gotStar(P(args[0]));
  case 'boost':return ui.boost();
  case 'phase':return ui.phase(args[0]);
  case 'bonus':return ui.bonus(args[0],args[1],args[2].map(i=>P(i)));
  case 'miniWait':waitOv.hidden=false;return;
  case 'miniResult':{waitOv.hidden=true;const[g,t,rows,fmt]=args,tk=++ON.cardTk;
   T.big(`<h2>${MINI_NAMES[g]}<br>結果（${t}）</h2><div style="display:grid;gap:6px">${[...rows].sort((a,b)=>fmt?b.win-a.win:b.s-a.s).map(r=>`<div class="row ${r.win?'w':''}"><span class="f">${fmt?(r.win?'勝ち':'負け'):1+rows.filter(q=>q.s>r.s).length+'位'}</span>${port(P(r.p).id)}<span>${P(r.p).name}<small>${MINI_UNIT[g](r.s)}</small></span><span>${COIN}＋${r.got}</span></div>`).join('')}</div><p style="text-align:center;font-size:13px">ミニゲームはホストの画面で行いました</p>`);
   setTimeout(()=>{if(ON.cardTk===tk)T.hideBig()},5000);return}
  default:if(name.startsWith('v:')){const k=name.slice(2);return ui.v[k]?ui.v[k](...args):undefined}}}
function guestResult(m){
 waitOv.hidden=true;const G=ON.G;if(!G)return;const tk=++ON.cardTk,boss=G.players.findIndex(p=>p.kind==='boss'),me=m.rows.find(r=>r.p===ON.mySlot),br=m.rows.find(r=>r.p===boss);
 const e=window.TENUN.big(`<h2>対戦結果</h2><div style="display:grid;gap:6px">${[...m.rows].sort((a,b)=>a.rank-b.rank).map(r=>`<div class="row ${r.p===ON.mySlot?'w':''}"><span class="f">${r.rank}位</span>${port(G.players[r.p].id)}<span>${G.players[r.p].name}</span><span>${STAR}${G.players[r.p].stars} ${COIN}${G.players[r.p].coins}</span></div>`).join('')}</div><p style="text-align:center">${me&&br?(me.rank<br.rank?'ボスより上位でゴール！':'ボスに届かなかった…'):''}</p><button class="pri" id="onResOk">タイトルへもどる</button>`);
 e.querySelector('#onResOk').onclick=()=>{window.TENUN.hideBig();teardown();window.TENUN.toTitle()}}
function guestData(m){
 if(!m)return;
 if(m.type==='full'){errCard('そのルームは満員か、対戦中です。');return}
 if(m.type==='start'){ON.G=m.G;ON.mySlot=m.slot;relabel(ON.G);hideOv();window.TENUN.spectate(ON.G);return}
 if(m.type==='sync'){if(!ON.G)return;ON.G=m.G;relabel(ON.G);window.TENUN.syncState(ON.G);return}
 if(m.type==='ask')return guestAsk(m);
 if(m.type==='chest')return guestChest(m);
 if(m.type==='result')return guestResult(m);
 if(m.type==='ev'){ON.evQ=ON.evQ.then(()=>applyEv(m.name,m.args)).catch(()=>{})}}
function joinRoom(code){
 if(typeof Peer==='undefined'){errCard('通信ライブラリ（PeerJS）を読み込めませんでした。ネット接続を確認してください。');return}
 teardown();ON.role='guest';
 card(`<h2>オンライン対戦</h2><p style="text-align:center">ルーム「${code}」に接続中…</p>`);
 ON.peer=new Peer();
 ON.peer.on('error',e=>{if(e.type==='peer-unavailable')errCard('ルームが見つかりませんでした。コードを確認してください。');else if(ON.G)hostGone();else errCard('接続できませんでした（'+e.type+'）。')});
 ON.peer.on('open',()=>{const conn=ON.peer.connect(PREFIX+code,{reliable:true});ON.conn=conn;
  conn.on('open',()=>card(`<h2>オンライン対戦</h2><p style="text-align:center">ルームに入りました。<br>ホストが対戦を始めるのを待っています…</p><button id="onLv">退出する</button>`),$('onLv').onclick=()=>{teardown();hideOv()});
  conn.on('data',guestData);
  conn.on('close',()=>{if(ON.role==='guest')hostGone()});
  conn.on('iceStateChanged',s=>{if((s==='disconnected'||s==='closed')&&ON.role==='guest')hostGone()})})}

/* ===== 入口（タイトル画面） ===== */
function showMenu(){
 card(`<h2>オンライン対戦</h2><p style="font-size:14px;font-weight:500">ルームコードで友達と対戦できます。ホストが対戦を進め、ゲストは自分の手番だけ操作します。ミニゲームはホストの画面で行い、結果が全員に届きます。</p><button class="pri" id="onMk">ルームを作る</button><div class="fld"><h3>ルームに入る</h3><input id="onCode" maxlength="5" placeholder="コード（5文字）" autocomplete="off" style="font:700 20px/1.4 monospace;text-transform:uppercase;padding:10px;border-radius:10px;border:2px solid var(--line);width:100%;background:#fff;color:var(--ink)"><button class="pri" id="onJn">入る</button></div><button id="onBk2">もどる</button>`);
 $('onMk').onclick=createRoom;$('onBk2').onclick=hideOv;
 $('onJn').onclick=()=>{const c=$('onCode').value.trim().toUpperCase();if(c.length<4){$('onCode').focus();return}joinRoom(c)}}
$('bOn').addEventListener('click',showMenu);
}
