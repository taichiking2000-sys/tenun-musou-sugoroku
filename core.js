/* 対戦ルール。画面には触れず、ui を通して表示する（自動対戦の検証でも同じコードを使う） */
if(typeof require!=='undefined'&&typeof module!=='undefined')Object.assign(globalThis,require('./config.js'));
/* 乱数はすべてここを通す。オンラインでは全員が同じ種を使い、同じ展開にする */
let RNG=Math.random;const setRng=f=>RNG=f||Math.random,seeded=a=>()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const R=n=>Math.floor(RNG()*n),pickOf=a=>a[R(a.length)],shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=R(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};

/* ===== 盤面の形 ===== */
const polar=(m,th,ex=0)=>{const r=10.4*(1+m.a*Math.cos(m.k*th+m.ph))+ex;return[r*1.1*Math.cos(th),r*.92*Math.sin(th)]};
function buildBoard(mi){
 const m=MAPS[mi],n=m.types.length,pts=[];for(let i=0;i<=720;i++)pts.push(polar(m,Math.PI/2+i/720*Math.PI*2));
 const L=[0];for(let i=1;i<=720;i++)L.push(L[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));
 const N=[];let j=0;for(let i=0;i<n;i++){const d=L[720]*i/n;while(L[j]<d)j++;const u=i/n*Math.PI*2;N.push({x:pts[j][0],z:pts[j][1],y:.4+(i?m.h*(.5-.5*Math.cos(u*3)):0),t:m.types[i],next:[(i+1)%n]})}
 const near=(x,z)=>N.reduce((b,q,i)=>Math.hypot(q.x-x,q.z-z)<Math.hypot(N[b].x-x,N[b].z-z)?i:b,0);
 const a=near(-11,2.6),b=near(11,2.6),A=N[a],B=N[b],s=m.short.length;let p=a;
 [...m.short].forEach((t,i)=>{const u=(i+1)/(s+1),arc=Math.sin(u*Math.PI);N.push({x:A.x+(B.x-A.x)*u,z:A.z+(B.z-A.z)*u+arc*.9,y:A.y+(B.y-A.y)*u+arc*1.7,t,next:[],short:1});N[p].next.push(N.length-1);p=N.length-1});
 N[p].next.push(b);N.main=n;N.fork=a;N.join=b;
 N.spots=[];for(let i=4;i<n;i+=4)N.spots.push(i);N.spots.push(n+2);
 const far=nx=>N.map((_,s)=>{const d=N.map(()=>99);d[s]=0;const q=[s];while(q.length){const c=q.shift();for(const k of nx(c))if(d[k]===99){d[k]=d[c]+1;q.push(k)}}return d});
 N.D=far(c=>N[c].next);N.Dn=far(c=>c===a?N[c].next.slice(0,1):N[c].next); // Dn=夜（虹の橋が渡れない）
 const bl=[...N.keys()].filter(i=>i<n&&N[i].t==='b');N.sky=Array.from({length:BALANCE.skyTiles},(_,i)=>bl[Math.floor((i+.5)*bl.length/BALANCE.skyTiles)]);
 return N}

/* 昼夜はターン数だけで決まる（1〜3ターン昼、4〜6ターン夜…） */
const isNight=G=>Math.floor((Math.min(G.round,G.max)-1)/BALANCE.phaseTurns)%2===1,phaseLeft=G=>BALANCE.phaseTurns-(Math.min(G.round,G.max)-1)%BALANCE.phaseTurns;
const skillOf=(settings,boss,s)=>({...s,...(settings.skills?.[boss.id]?.[s.key]||{})});

/* Exの相手は、自分以外の操作できるキャラ9人からランダムで2人。元ボスの能力はボスのときの値のまま、全員が敵どうし */
function newGame({map,hero,mode='story',settings=DEFAULTS,seats,team=false,mate=-1}){ // seats=[{c:キャラ番号,n:名前}] オンラインの参加者（最大4人）
 const m=MAPS[map],boss=BOSSES[m.boss],B=BALANCE,d=settings.diff;
 const me=(seats||[{c:hero}]).map(s=>({...s,h:ROSTER[s.c]})),pool=(m.ex?ROSTER:HEROES).filter(c=>!me.some(x=>x.h===c));
 const mk=(c,kind,o)=>({id:c.id,name:c.name,color:c.color,kind,dice:[...c.dice],diceB:c.diceB||null,luck:0,diceName:c.diceName,coins:B.startCoins,stars:0,items:[],pos:0,walk:0,mg:0,mgWin:0,slow:0,half:0,poison:0,shield:0,cd:{},used:{},side:'B',...o});
 const power=c=>({iq:Math.min(.95,c.iq+B.bossIqShift[d]),mini:c.ex?c.mini+B.exMiniShift[d]:c.id==='tenun'?B.bossMiniCap:Math.min(B.bossMiniCap,c.mini+B.bossMiniShift[d])});
 const com=c=>{const b=BOSSES.indexOf(c);return mk(c,'com',b>=0?{boss:b,...power(c)}:{iq:B.comIq[d],mini:B.comMini[d]})};
 const human=x=>{const b=bossOf(x.c);return mk(x.h,'human',{iq:1,mini:.5,...(x.n?{name:x.n}:{}),...(b>=0?{boss:b}:{})})},fill=shuffle(pool),mt=team&&!seats?ROSTER[mate]:null;if(mt&&mt!==me[0].h){const i=fill.indexOf(mt);if(i>=0)fill.splice(i,1);fill.unshift(mt)}
 const mates=fill.slice(0,Math.max(0,3-me.length)).map(com);
 const wake=boss.ex?Math.max(0,...me.map(x=>B.exAwake[x.h.id]||0)):0;
 const players=[...me.map(human),...mates];if(players.length<4)players.push(
  mk(boss,'boss',{boss:m.boss,...(boss.ex?{coins:boss.startCoins,stars:boss.startStars}:{}),...power(boss),...(wake?{mini:power(boss).mini+wake}:{})}));
 /* 2on2：ひとり用は自分と相方が蒼。オンラインは席ごとの指定に、COMとボスを空きへ入れる */
 let order=shuffle([0,1,2,3]);if(team){const g=seats?me.map(x=>x.g):[0,0,1,1];for(const t of[0,1])while(g.length<4&&g.filter(x=>x===t).length<2)g.push(t);players.forEach((p,i)=>p.team=g[i]);const a=order.filter(i=>g[i]===g[order[0]]),b=order.filter(i=>g[i]!==g[order[0]]);order=[a[0],b[0],a[1],b[1]]}
 const N=buildBoard(map);
 return{v:1,...(team?{team:true,mate}:{}),id:Date.now(),map,mode,hero,max:settings.turns,round:1,k:0,cur:0,order,players,types:N.map((n,i)=>N.sky.includes(i)?'d':n.t),phase:0,star:pickOf(N.spots.filter(s=>N.D[0][s]>=6)),boost:false,lastMini:-1,log:{ult:0,skills:{}},...(m.gim?{gr:0,zone:null,wind:0}:{})}}

/* ミニゲームのCOM得点（数が大きいほど良い）。s=強さ0〜1 */
const miniAuto=(g,s)=>{const n=(RNG()+RNG()-1);return[()=>Math.round(18+s*34+n*8),()=>-Math.round(620-s*380+n*110),()=>Math.round(Math.min(300,(45+s*50+n*22)*3)),()=>{let t=11;for(let i=0;i<9;i++)if(RNG()<.52-s*.55)t+=.9;return-(t+RNG()*.5)},
 ()=>Math.round(Math.max(200,Math.min(2500,500+s*1400+n*500))),()=>Math.round(Math.max(0,8+s*22+n*6)),()=>-Math.round(2400-s*1300+n*250),()=>Math.round(Math.max(1,3+s*28+n*8)),()=>0][g]()};
const MINI_NAMES=['連打！エナジーチャージ','反応！閃光シグナル','一閃！タイミングゲージ','激走！ハードルダッシュ','雷よけサバイバル','流れ星キャッチ','早押し！数字タッチ','光の記憶','読み合い！宝の部屋'];

class Match{
 constructor(G,ui,settings){this.G=G;this.ui=ui;this.set=settings;this.N=buildBoard(G.map);this.bossI=G.players.findIndex(p=>p.kind==='boss')}
 get P(){return this.G.players}
 get night(){return isNight(this.G)}
 get D(){return this.night?this.N.Dn:this.N.D}
 nx(pos){const a=this.N[pos].next;return this.night&&pos===this.N.fork?a.slice(0,1):a}
 shut(i){return this.night&&this.N[i].short}
 isH(p){return p.kind==='human'&&!p.auto}
 rank(p){return 1+this.P.filter(q=>q.stars>p.stars||q.stars===p.stars&&q.coins>p.coins).length}
 others(p){return this.P.filter(q=>q!==p)}
 /* 妨害や対決の相手。2on2では相手チームだけ */
 foes(p){return this.G.team?this.P.filter(q=>q.team!==p.team):this.others(p)}
 mate(p){return this.G.team?this.P.find(q=>q!==p&&q.team===p.team):null}
 teamSum(t){return this.P.filter(p=>p.team===t).reduce((a,p)=>({s:a.s+p.stars,c:a.c+p.coins}),{s:0,c:0})}
 leader(p){return this.foes(p).sort((a,b)=>b.stars-a.stars||b.coins-a.coins)[0]}
 /* オンラインは専用の5種（4〜8番）から選ぶ */
 game(){return this.net?4+R(5):R(4)}
 mul(){return this.G.boost?BALANCE.boostMul:1}
 pay(p,n){const b=p.coins;p.coins=Math.max(0,p.coins+n);return p.coins-b}
 async gain(p,n,why){const d=this.pay(p,n);this.ui.hud();this.ui.v.fx(this.P.indexOf(p),d>=0?'coin':'bad');await this.ui.banner(`${p.name} コイン${d>=0?'＋':'−'}${Math.abs(d)}`,why,d>=0?'good':'bad')}
 smart(p){return p.deep||RNG()<p.iq}

 /* --- 行動の評価 --- */
 score(pos,left,coins,star,acc,deep){
  if(left<=0){const t=this.G.types[pos],m=this.mul();acc+={S:2,b:3*m,r:-3*m,d:5*m,n:6,g:8,y:5,v:2,e:2}[t];acc-=(star<0?9:this.D[pos][star])*(coins>=20?1.9:coins>=12?.9:.35);if(this.act&&this.act.kind!=='boss'&&this.G.zone?.includes(pos))acc-=BALANCE.blaze.dmg;
   if(deep){let s=0;for(let f=1;f<=6;f++)s+=this.score(pos,f,coins,star,0,false);acc+=s/6*.5}return acc}
  let best=-1e9;for(const n of this.nx(pos))best=Math.max(best,this.enter(n,left-1,coins,star,acc,deep));return best}
 enter(n,left,coins,star,acc,deep){if(n===star&&coins>=20){const k=this.act?.x2&&coins>=40?2:1;coins-=20*k;acc+=45*k;star=-1}return this.score(n,left,coins,star,acc,deep)}
 plan(p,steps){return this.score(p.pos,this.adj(p,steps),p.coins,this.G.star,0,!!p.deep)}
 wind(p){const w=this.G.wind||0;return p.kind==='boss'?Math.max(0,w):w}
 adj(p,n){if(n)n=Math.max(1,n+this.wind(p));if(p.half)n=Math.ceil(n/2);if(p.slow)n=Math.max(n?1:0,n-3);return n}
 diceValue(p,f,add=0){return f.reduce((s,x,k)=>s+this.plan(p,x+add)+(f===p.dice&&p.diceB?p.diceB[k]:0),0)/f.length}

 /* --- ボスのスキル --- */
 skill(p,kind){const b=BOSSES[p.boss],s=b.skills.find(x=>x.kind===kind);return s&&skillOf(this.set,b,s)}
 ready(p,s){return s&&!(p.cd[s.key]>0)&&(p.used[s.key]||0)<s.uses}
 use(p,s){p.used[s.key]=(p.used[s.key]||0)+1;p.cd[s.key]=s.cd+1;this.G.log.skills[s.key]=(this.G.log.skills[s.key]||0)+1}
 async trySkill(p,kind){if(p.boss==null)return null;const s=this.skill(p,kind);if(!this.ready(p,s))return null;
  if(RNG()>s.rate*BALANCE.rankMul[this.rank(p)-1])return null;this.use(p,s);await this.ui.skill(p,s);return s}
 async hinder(from,to){if(!to.shield)return true;to.shield--;this.ui.hud();await this.ui.banner(`${to.name}の守りの札が防いだ！`,'','good');return false}
 paint(list,t){list.forEach(i=>this.G.types[i]=t);this.ui.v.tiles(this.G.types,list)}
 ahead(pos,n){const a=[];for(let i=0;i<n;i++){pos=this.N[pos].next[0];a.push(pos)}return a}
 async bossPre(p,fx){
  for(const k in p.cd)if(p.cd[k]>0)p.cd[k]--;
  const G=this.G,b=BOSSES[p.boss],u=skillOf(this.set,b,b.ult),lead=this.leader(p);
  if(this.ready(p,u)&&(u.always||p.stars<Math.max(...this.foes(p).map(q=>q.stars)))&&G.round>G.max*BALANCE.ultFrom&&RNG()<u.rate){
   this.use(p,u);G.log.ult++;await this.ui.cutin(p,u);
   if(u.kind==='march'){fx.add+=u.add;await this.gain(p,u.coins,u.name)}
   if(u.kind==='erupt')for(const q of this.foes(p))if(await this.hinder(p,q))await this.gain(q,-u.coins,u.name);
   if(u.kind==='zero'){for(const q of this.foes(p))if(await this.hinder(p,q))q.half=1;await this.gain(p,u.coins,'相手全員の次の移動が半分')}
   if(u.kind==='dark'){let s=0;for(const q of this.foes(p))if(await this.hinder(p,q))s-=this.pay(q,-u.coins);await this.gain(p,s,u.name);this.paint(this.ahead(lead.pos,9).filter(i=>'by'.includes(G.types[i])).slice(0,u.n),'r')}
   if(u.kind==='tandava'){for(const q of this.foes(p))if(q.items.length&&await this.hinder(p,q)){q.items=[];await this.ui.banner(`${q.name}のアイテムが砕け散った！`,'','bad')}this.paint(this.ahead(lead.pos,12).filter(i=>'byg'.includes(G.types[i])).slice(0,u.n),'r');await this.ui.banner('世界が破壊された！','マスが赤に変わる','bad')}
   if(u.kind==='ragnarok'){for(const q of this.foes(p))if(q.coins>1&&await this.hinder(p,q))await this.gain(q,-Math.ceil(q.coins/2),u.name);await this.gain(p,u.coins,u.name)}
   if(u.kind==='yakumo')for(const q of this.foes(p))if(await this.hinder(p,q))await this.blow(q,u.n);
   if(u.ahead){await this.gain(p,u.coins,u.name);const a=this.ahead(p.pos,u.ahead+2).slice(u.ahead-2).filter(i=>G.types[i]!=='S');G.star=a[Math.min(2,a.length-1)];await this.ui.v.star(G.star,true);this.ui.hud();await this.ui.banner(`スターが${p.name}の前方へ！`,'交換にはコイン20枚が必要','bad')}
  }
  if(await this.trySkill(p,'foresight'))p.deep=true;
  const tax=this.skill(p,'tax');if(tax&&await this.trySkill(p,'tax')){let s=0;for(const q of this.foes(p))if(await this.hinder(p,q))s-=this.pay(q,-tax.n);await this.gain(p,s,tax.name)}
  if(this.skill(p,'drain')&&lead.coins>2){const s=await this.trySkill(p,'drain');if(s&&await this.hinder(p,lead)){const d=-this.pay(lead,-s.n);await this.gain(p,d,`${lead.name}から奪った`)}}
  if(this.skill(p,'freeze')&&!lead.half){const s=await this.trySkill(p,'freeze');if(s&&await this.hinder(p,lead)){lead.half=1;await this.ui.banner(`${lead.name}が凍りついた！`,'次の移動が半分','bad')}}
  if(this.skill(p,'poison')&&!lead.poison){const s=await this.trySkill(p,'poison');if(s&&await this.hinder(p,lead)){lead.poison=s.n;this.ui.hud();await this.ui.banner(`${lead.name}が毒におかされた！`,`${s.n}手番のあいだコイン−3`,'bad')}}
  if(this.skill(p,'slash')&&lead.coins>2){const s=await this.trySkill(p,'slash');if(s){lead.shield=0;await this.gain(lead,-s.n,s.name)}}
  if(this.skill(p,'sweep')){const q=[...this.foes(p)].sort((a,b)=>b.stars-a.stars||b.coins-a.coins).find(q=>q.items.length||q.shield);if(q){const s=await this.trySkill(p,'sweep');if(s){let t='守りの札';if(q.shield)q.shield=0;else{const k=q.items.splice(R(q.items.length),1)[0];t=ITEMS[k].n;if(p.items.length<BALANCE.maxItems)p.items.push(k)}this.ui.hud();await this.ui.banner(`${q.name}の「${t}」を刈り取った！`,s.name,'bad')}}}
  if(this.skill(p,'push')&&lead.pos){const s=await this.trySkill(p,'push');if(s&&await this.hinder(p,lead))await this.blow(lead,s.n)}
  if(this.skill(p,'burn')){const s=await this.trySkill(p,'burn');if(s){this.paint(this.ahead(lead.pos,7).filter(i=>'byg'.includes(G.types[i])).slice(1,1+s.n),'r');await this.ui.banner('前方のマスが赤く燃え上がった！','','bad')}}
  if(this.skill(p,'reshape')){const mine=this.ahead(p.pos,6).filter(i=>G.types[i]==='r'),his=this.ahead(lead.pos,6).filter(i=>'gby'.includes(G.types[i])&&!mine.includes(i));
   const s=await this.trySkill(p,'reshape');if(s){const a=mine.slice(0,s.n);if(a.length)this.paint(a,'g');const c=his.slice(1,1+s.n-a.length);if(c.length)this.paint(c,'r');await this.ui.banner('盤上のマスが書き換えられた！',`${a.length+c.length}マス変化`,'bad')}}
 }

 /* 吹きもどし。スタートより後ろへは行かない */
 async blow(q,n){let k=0;while(k<n&&q.pos){q.pos=(f=>f<0?this.N.fork:f)(this.N.findIndex(x=>x.next[0]===q.pos));k++}if(!k)return;await this.ui.v.warp(this.P.indexOf(q),q.pos);await this.ui.banner(`${q.name}は${k}マス押しもどされた！`,'','bad')}

 /* --- Exマップの特別ルール --- */
 async roundStart(){const G=this.G,g=MAPS[G.map].gim,B=BALANCE;if(!g||G.gr===G.round)return;G.gr=G.round;const some=(s,n)=>shuffle([...this.N.keys()].filter(i=>s.includes(G.types[i]))).slice(0,n);
  if(g==='rebirth'){const a=some('by',B.rebirth.destroy),r=some('r',B.rebirth.revive+B.rebirth.bloom);if(a.length)this.paint(a,'r');if(r.length)this.paint(r.slice(0,B.rebirth.revive),'b');if(r.length>B.rebirth.revive)this.paint(r.slice(B.rebirth.revive),'g');await this.ui.banner('破壊と再生',`${a.length}マスが壊れ、${r.length}マスが生まれ変わった`)}
  if(g==='blaze'){const q=pickOf(this.others(this.P[this.bossI]));G.zone=this.ahead(q.pos,2+B.blaze.len).slice(2).filter(i=>G.types[i]!=='S');this.ui.v.zone(G.zone);this.ui.hud();await this.ui.banner('炎の波が来る！',`燃えるマスでターンを終えるとコイン−${B.blaze.dmg}`,'bad')}
  if(g==='storm'){G.wind=pickOf(B.storm.winds);this.ui.hud();await this.ui.banner(G.wind>0?'追い風！':'向かい風！',G.wind>0?`全員の移動＋${G.wind}`:`スサノオ以外の移動−${-G.wind}`,G.wind>0?'good':'bad')}}
 async roundEnd(){const G=this.G,g=MAPS[G.map].gim,B=BALANCE,O=this.others(this.P[this.bossI]);
  if(g==='blaze'){for(const q of O)if(G.zone?.includes(q.pos)&&q.coins&&await this.hinder(null,q))await this.gain(q,-B.blaze.dmg,'炎の波にのまれた！');G.zone=null;this.ui.v.zone([])}
  if(g==='storm'){const q=pickOf(O.filter(q=>q.coins));if(q&&await this.hinder(null,q))await this.gain(q,-B.storm.bolt,'稲妻が落ちた！')}}

 /* --- アイテム --- */
 addItem(p){const k=Object.keys(ITEMS).flatMap(k=>Array(ITEMS[k].w).fill(k));const it=pickOf(k);p.items.push(it);return it}
 async giveItem(p,why){if(p.items.length>=BALANCE.maxItems)return this.gain(p,5,'持ち物がいっぱいなので換金');const k=this.addItem(p);this.ui.hud();await this.ui.banner(`${p.name}は「${ITEMS[k].n}」を入手`,why||ITEMS[k].d,'good')}
 /* いま使って意味のあるアイテムか */
 usable(p,k){if(k==='wbox')return this.G.team?this.mate(p).pos!==p.pos:this.foes(p).some(q=>q.pos!==p.pos);if(k==='bell')return this.foes(p).some(q=>q.coins>1||q.stars&&p.coins>=BALANCE.ghostPrice);return true}
 async target(p,title,list=this.foes(p)){return this.isH(p)?this.ui.ask(p,title,list.map(q=>({label:q.name,sub:`スター${q.stars}・コイン${q.coins}・${this.rank(q)}位`,who:q,v:q}))):null}
 async useItem(p,k,fx){const G=this.G,i=this.P.indexOf(p);p.items.splice(p.items.indexOf(k),1);this.ui.hud();await this.ui.banner(`${p.name}：${ITEMS[k].n}！`,G.team&&ITEMS[k].d2||ITEMS[k].d);
  if(k==='glove'){const q=await this.target(p,'だれのコインを奪う？')||[...this.foes(p)].sort((a,b)=>Math.min(10,b.coins)-Math.min(10,a.coins)||b.stars-a.stars)[0];if(await this.hinder(p,q)){const d=-this.pay(q,-10);await this.gain(p,d,`${q.name}から奪った`);if(q.boss!=null)await this.ui.say(q,'hinder')}}
  if(k==='chain'){const q=await this.target(p,'だれにくさりを付ける？')||this.leader(p);if(await this.hinder(p,q)){q.slow=1;this.ui.v.fx(this.P.indexOf(q),'bad');await this.ui.banner(`${q.name}の次の移動が−3`,'','bad');if(q.boss!=null)await this.ui.say(q,'hinder')}}
  if(k==='warp'){p.pos=G.star;await this.ui.v.warp(i,p.pos);await this.starStop(p)}
  if(k==='wbox'){const L=this.foes(p).filter(q=>q.pos!==p.pos),q=this.mate(p)||await this.target(p,'だれのマスへ移動する？',L)||[...L].sort((a,b)=>this.D[a.pos][G.star]-this.D[b.pos][G.star])[0];p.pos=q.pos;await this.ui.v.warp(i,p.pos);await this.ui.banner(`${q.name}のマスへ移動した！`,'','good');await this.starStop(p)}
  if(k==='bell')await this.ghost(p);
  if(k==='x2')p.x2=1;
  if(k==='dbl')fx.dbl=1;if(k==='boots')fx.add+=3;if(k==='shield')p.shield=1;this.ui.hud()}
 /* ゴースト：無料でコイン半分、または50枚でスター1個。守りの札で防がれたら50枚は払わない */
 async ghost(p){const C=BALANCE.ghostPrice,cs=this.foes(p).filter(q=>q.coins>1),ss=p.coins>=C?this.foes(p).filter(q=>q.stars>0):[];let star=ss.length>0;
  if(cs.length&&ss.length&&this.isH(p))star=await this.ui.ask(p,'ゴーストに何をたのむ？',[{label:'コインを半分奪う',sub:'無料',go:1,v:false},{label:'スターを1つ奪う',sub:`コイン${C}枚を払う`,v:true}]);
  const L=star?ss:cs,q=await this.target(p,star?'だれのスターを奪う？':'だれのコインを半分奪う？',L)||[...L].sort((a,b)=>star?b.stars-a.stars||b.coins-a.coins:b.coins-a.coins)[0];
  await this.ui.ghost?.(p,q,star);if(!await this.hinder(p,q))return;
  if(star){p.coins-=C;q.stars--;p.stars++;this.ui.hud();this.ui.v.fx(this.P.indexOf(p),'star');await this.ui.banner(`${q.name}からスターを1つ奪った！`,`コイン−${C}`,'good')}
  else{const d=-this.pay(q,-Math.floor(q.coins/2));await this.gain(p,d,`${q.name}のコインを半分奪った`)}
  if(q.boss!=null)await this.ui.say(q,'hinder')}
 aiItem(p){if(!p.items.length||!this.smart(p))return null;const has=k=>p.items.includes(k),d=this.D[p.pos][this.G.star],rich=p.coins>=20,L=this.leader(p);
  if(has('bell')&&this.usable(p,'bell')&&(p.coins>=BALANCE.ghostPrice&&this.foes(p).some(q=>q.stars)||this.foes(p).some(q=>q.coins>=16)))return'bell';
  if(has('x2')&&p.coins>=40&&d<=6)return'x2';
  if(has('wbox')&&rich&&this.usable(p,'wbox')){const b=this.G.team?this.D[this.mate(p).pos][this.G.star]:Math.min(...this.foes(p).map(q=>this.D[q.pos][this.G.star]));if(b<d-(p.items.length>2?0:4))return'wbox'}
  if(has('warp')&&rich&&d>2)return'warp';
  if(has('glove')&&this.foes(p).some(q=>q.coins>=(p.coins<20&&p.coins>=12?20-p.coins:8)))return'glove';
  if(has('chain')&&(this.D[L.pos][this.G.star]<9||p.items.length>2)&&!L.slow)return'chain';
  if(has('dbl')&&d>5&&rich||has('dbl')&&p.items.length>2)return'dbl';
  if(has('boots')&&this.diceValue(p,NORMAL_DICE,3)>this.diceValue(p,NORMAL_DICE)+1)return'boots';
  if(has('shield')&&!p.shield)return'shield';return null}

 /* --- スター --- */
 async starStop(p){const G=this.G;if(p.pos!==G.star)return;if(p.coins<BALANCE.starPrice){if(this.isH(p))await this.ui.banner('スターに到着！でもコイン不足',`あと${BALANCE.starPrice-p.coins}枚`,'bad');return}
  const c=BALANCE.starPrice,two=p.x2&&p.coins>=c*2;let n=two?2:1;
  if(this.isH(p)){n=await this.ui.ask(p,two?'2倍カード！スターを何個交換する？':p.x2?`スターと交換する？（2個には${c*2}枚必要）`:`コイン${c}枚でスターと交換する？`,[...(two?[{label:'2個交換する',sub:`コイン${c*2}枚・残り${p.coins-c*2}枚`,go:1,v:2}]:[]),{label:two?'1個だけ':'交換する',sub:`${two?`コイン${c}枚・`:''}残り${p.coins-c}枚`,go:!two,v:1},{label:'やめておく',v:0}]);if(!n)return}
  p.coins-=c*n;p.stars+=n;p.x2=0;this.ui.hud();await this.ui.gotStar(p,n);await this.moveStar()}
 async moveStar(){const G=this.G;G.star=pickOf(this.N.spots.filter(s=>s!==G.star&&!this.shut(s)&&G.types[s]!=='S'&&!this.P.some(q=>q.pos===s)));this.ui.hud();await this.ui.v.star(G.star,true);await this.ui.banner('スターが別の場所へ移動した！')}

 /* --- 手番 --- */
 async turn(i){const G=this.G,p=this.P[i],fx={add:0,dbl:0};G.cur=i;p.deep=false;for(const q of this.P)q.x2=0;this.act=p;if(this.net&&p.kind==='human')p.auto=!await this.ui.sync(i);this.ui.hud();await this.ui.turnStart(p,i);
  if(p.poison>0){p.poison--;await this.gain(p,-3,`コブラの毒（あと${p.poison}回）`)}
  if(p.boss!=null)await this.bossPre(p,fx);
  let die,used=0;
  if(this.isH(p))for(;;){const rec=p.deep?(this.diceValue(p,p.dice,fx.add)>=this.diceValue(p,NORMAL_DICE,fx.add)?'s':'n'):'',tip=v=>rec===v?'先読み：こちらが有利':'';
   const o=[{label:'通常サイコロ',faces:NORMAL_DICE,go:1,sub:tip('n'),v:'n'},{label:p.diceName,faces:p.dice,fb:p.diceB,go:1,sub:tip('s'),v:'s'}];if(!used)p.items.filter(k=>this.usable(p,k)).forEach(k=>o.push({label:ITEMS[k].n,sub:G.team&&ITEMS[k].d2||ITEMS[k].d,item:k,v:k}));
   const w=this.wind(p),st=(w?`風で移動${w>0?'＋':'−'}${Math.abs(w)}　`:'')+(p.half?'凍結で移動半分　':'')+(p.slow?'くさりで移動−3　':'')+(fx.add?`移動＋${fx.add}　`:'')+(fx.dbl?'サイコロ2個　':'')+(p.x2?'2倍カード中　':'');
   const v=await this.ui.ask(p,`${st}スターまで${this.D[p.pos][G.star]}マス`,o);if(v==='n'||v==='s'){die=v;break}used=1;await this.useItem(p,v,fx)}
  else{const it=this.aiItem(p);if(it)await this.useItem(p,it,fx);const a=this.diceValue(p,NORMAL_DICE,fx.add),b=this.diceValue(p,p.dice,fx.add);die=this.smart(p)?(b>=a?'s':'n'):pickOf(['n','s'])}
  const f=die==='s'?p.dice:NORMAL_DICE;let ix=R(6);
  if(await this.trySkill(p,'fate')){if(this.isH(p)){const u=[...new Set(f)];ix=f.indexOf(await this.ui.ask(p,'出したい目を選ぶ',u.map(x=>({label:`${x}を出す`,sub:x+fx.add===this.D[p.pos][G.star]?'スターにぴったり':'',v:x}))))}else{let b=-1e9;f.forEach((x,k)=>{const v=this.plan(p,x+fx.add);if(v>b){b=v;ix=k}})}await this.ui.say(p,'dice')}else if(p.boss!=null&&RNG()<.25)await this.ui.say(p,'dice');
  await this.ui.v.roll(i,f,ix);let n=f[ix];const omake=async k=>{const c=die==='s'&&p.diceB?p.diceB[k]:0;if(c)await this.gain(p,c,'サイコロのオマケ')};await omake(ix);if(fx.dbl){const j=R(6);await this.ui.v.roll(i,f,j);n+=f[j];await omake(j)}
  n+=fx.add;const raw=n;n=this.adj(p,n);p.slow=p.half=0;
  const hs=this.skill2(p,'haste');if(hs&&n&&this.rank(p)>=hs.minRank){const s=await this.trySkill(p,'haste');const mx=Math.floor(n*s?.mult);if(s&&this.isH(p)){if(mx>n)n=await this.ui.ask(p,'何マス進む？',Array.from({length:mx-n+1},(_,k)=>({label:`${n+k}マス`,sub:n+k===this.D[p.pos][G.star]?'スターにぴったり':'',v:n+k})))}else if(s){let b=-1e9,bn=n;for(let x=n;x<=Math.floor(n*s.mult);x++){const v=this.score(p.pos,x,p.coins,G.star,0,!!p.deep);if(v>=b){b=v;bn=x}}n=bn}}
  if(raw!==n||fx.dbl)await this.ui.banner(`${n}マス進む`);
  if(!n){await this.ui.banner('不発！動けない','','bad');p.side='B';return}
  await this.move(p,i,n,true);p.x2=0;await this.land(p,i);this.ui.v.settle();this.ui.hud()}
 skill2(p,k){return p.boss!=null?this.skill(p,k):null}
 async move(p,i,n){const G=this.G;while(n>0){this.ui.steps(n);let nx=this.nx(p.pos),to=nx[0];
   if(nx.length>1){const sc=nx.map(x=>this.enter(x,n-1,p.coins,G.star,0,!!p.deep));
    if(this.isH(p)){this.ui.v.mark(nx);to=await this.ui.ask(p,`分かれ道！（あと${n}マス）`,nx.map((x,j)=>({label:j?'虹の橋（赤マス多め）':'本道',sub:`スターまで${1+this.D[x][G.star]}マス${p.deep&&sc[j]===Math.max(...sc)?'・先読み：有利':''}`,rainbow:j,v:x})));this.ui.v.mark([])}
    else to=this.smart(p)?nx[sc[1]>sc[0]?1:0]:pickOf(nx)}
   const fr=p.pos;p.pos=to;await this.ui.v.hop(i,fr,to);p.walk++;n--;
   if(G.types[to]==='S')await this.gain(p,BALANCE.startBonus,'スタート通過ボーナス');
   if(to===G.star)await this.starStop(p)}this.ui.steps(0)}

 /* --- マスの効果 --- */
 async land(p,i){const G=this.G,t=G.types[p.pos],m=this.mul(),B=BALANCE;p.side=SPACES[t].side;
  if(t==='b')return this.gain(p,B.blue*m,m>1?'青マス 2倍！':'青マス');
  if(t==='r'){if(p.shield){p.shield=0;this.ui.hud();return this.ui.banner('守りの札が赤マスを防いだ！','','good')}if(await this.trySkill(p,'guard'))return;return this.gain(p,-B.red*m,m>1?'赤マス 2倍…':'赤マス')}
  if(t==='d')return this.gain(p,B.sunCoins*m,m>1?'太陽マス 2倍！':'太陽マス');
  if(t==='n'){const q=[...this.foes(p)].sort((a,b)=>b.coins-a.coins)[0];if(!q.coins)return this.gain(p,3,'月マス');if(await this.hinder(p,q)){const d=-this.pay(q,-B.moonSteal);await this.gain(p,d,`月マス　${q.name}からもらった`)}return}
  if(t==='y')return this.giveItem(p);if(t==='g')return this.luck(p,i);if(t==='v')return this.versus(p);if(t==='e')return this.event(p,i)}
 async luck(p,i){p.luck=(p.luck||0)+1;const m=this.G.boost?1.5:1,pool=shuffle([{k:'coin',n:Math.round(10*m),t:`コイン＋${Math.round(10*m)}`},{k:'coin',n:Math.round(15*m),t:`コイン＋${Math.round(15*m)}`},{k:'item',t:'アイテム入手'},{k:'near',t:'スターの3マス手前へ'},{k:'rob',t:'相手全員から3枚ずつ'}]).slice(0,3);
  const c=pool[await this.ui.chest(p,pool,this.isH(p)?null:R(3))];
  if(c.k==='item')return this.giveItem(p,'幸運の宝箱');
  if(c.k==='near'){p.pos=pickOf(this.N.map((_,x)=>x).filter(x=>this.D[x][this.G.star]===3&&!this.shut(x)));await this.ui.v.warp(i,p.pos);return this.ui.banner(`${p.name}はスターの3マス手前へ！`,'','good')}
  let g=c.n;if(c.k==='rob'){g=0;for(const q of this.foes(p))if(await this.hinder(p,q))g-=this.pay(q,-3)}
  await this.gain(p,g,c.t);
  for(const b of this.P){if(b.boss==null||!this.foes(b).includes(p)||!this.skill(b,'snatch')||this.rank(p)>=this.rank(b)||g<2)continue;const s=await this.trySkill(b,'snatch');if(s&&await this.hinder(b,p)){const d=-this.pay(p,-Math.min(s.n,Math.floor(g/2)));await this.gain(b,d,'運命強奪')}}}
 async versus(p){const q=await this.target(p,'VSマス！だれに挑む？')||(this.smart(p)?[...this.foes(p)].sort((a,b)=>b.coins-a.coins)[0]:pickOf(this.foes(p)));
  const g=this.game(),st=Math.min(this.G.boost?BALANCE.vsStakeBoost:BALANCE.vsStake,Math.max(p.coins,q.coins));
  const s=await this.ui.mini(g,[p,q],`VS対決　${p.name} 対 ${q.name}`,null,`勝者がコインを最大${st}枚奪う`);
  if(s[0]===s[1])return this.ui.banner('引き分け！','コインの移動なし');const[w,l]=s[0]>s[1]?[p,q]:[q,p];if(await this.hinder(w,l)){const d=-this.pay(l,-st);await this.gain(w,d,`${l.name}に勝利！`)}}
 async event(p,i){const G=this.G,e=pickOf(['swap','rain','star','map','map']);
  if(e==='swap'){const q=pickOf(this.others(p)),j=this.P.indexOf(q);[p.pos,q.pos]=[q.pos,p.pos];await this.ui.banner('入れ替わりの風！',`${p.name}と${q.name}の位置が入れ替わる`);await Promise.all([this.ui.v.warp(i,p.pos),this.ui.v.warp(j,q.pos)]);return}
  if(e==='rain'){this.P.forEach((q,j)=>{q.coins+=5;this.ui.v.fx(j,'coin')});this.ui.hud();return this.ui.banner('コインの雨！','全員コイン＋5','good')}
  if(e==='star'){await this.ui.banner('星のきまぐれ！');return this.moveStar()}
  if(G.map===0)return this.gain(p,8,'王の宝物庫を見つけた！');
  if(G.map===1){for(const q of this.foes(p))this.pay(q,-4);this.ui.hud();return this.ui.banner('火山が噴火！',G.team?'相手チームはコイン−4':`${p.name}以外はコイン−4`,'bad')}
  if(G.map===2){await this.ui.banner('氷の上をすべって3マス前進！');return this.move(p,i,3)}
  if(G.map===3){this.pay(p,-4);await this.ui.banner('闇の取引',`コイン−4でアイテムを得る`,'bad');return this.giveItem(p)}
  return this.gain(p,pickOf([16,8,-6]),'帝国のルーレット')}

 /* --- 全員のあと --- */
 async miniPhase(){const G=this.G,P=this.P;let g;do g=this.game();while(g===G.lastMini);G.lastMini=g;
  const b=P.filter(p=>G.team?p.team===0:p.side==='B'),r=P.filter(p=>!b.includes(p)),fmt=Math.min(b.length,r.length),name=['4人対戦','1対3','2対2'][fmt];
  const s=await this.ui.mini(g,P,name,fmt?[b,r]:null,null);const got=P.map(()=>0),win=P.map(()=>false),B=BALANCE;
  if(!fmt)P.forEach((p,i)=>{const k=s.filter(x=>x>s[i]).length;got[i]=B.miniFFA[k];win[i]=!k});
  else{const avg=t=>t.reduce((a,p)=>a+s[P.indexOf(p)],0)/t.length,W=avg(b)>=avg(r)?b:r;P.forEach((p,i)=>{win[i]=W.includes(p);const solo=(b.includes(p)?b:r).length===1;got[i]=fmt===2?B.mini2v2[win[i]?0:1]:win[i]?(solo?B.mini1v3.solo:B.mini1v3.trio):B.mini1v3.lose})}
  P.forEach((p,i)=>{p.coins+=got[i];p.mg+=got[i];if(win[i])p.mgWin++});this.ui.hud();await this.ui.miniResult(g,name,P.map((p,i)=>({p,s:s[i],got:got[i],win:win[i]})),fmt)}
 /* --- 昼と夜 --- */
 skyTiles(){const G=this.G,t=this.night?'n':'d',ch=this.N.sky.filter(i=>'bdn'.includes(G.types[i])&&G.types[i]!==t);ch.forEach(i=>G.types[i]=t);return ch}
 async dayNight(){const G=this.G,first=G.phase==null,now=this.night?1:0;if(G.phase===now)return;G.phase=now;const ch=this.skyTiles();
  if(first)this.ui.v.tiles(G.types);else{await this.ui.phase(now);this.ui.v.tiles(G.types,ch)}
  this.ui.hud();if(this.shut(G.star)){await this.ui.banner('虹の橋のスターが移動する！');await this.moveStar()}
  if(first)return;const p=[...this.P].sort((a,b)=>a.stars-b.stars||a.coins-b.coins)[0],w=GUIDES[now].name+'からの贈り物';
  if(now)await this.giveItem(p,w);else await this.gain(p,BALANCE.dayGift,w)}
 async run(){const G=this.G;
  while(G.round<=G.max){if(!G.k)await this.dayNight();else if(G.phase==null){G.phase=this.night?1:0;this.skyTiles();this.ui.v.tiles(G.types)}
   if(!G.k)await this.roundStart();
   if(!G.boost&&G.round>G.max-BALANCE.boostTurns){G.boost=true;await this.ui.boost()}
   while(G.k<4){this.ui.save();await this.turn(G.order[G.k]);G.k++}
   this.ui.save();await this.miniPhase();await this.roundEnd();G.k=0;G.round++}
  return this.finish()}
 async finish(){const P=this.P,A=[['ミニゲームスター','ミニゲームで最も稼いだ','mg'],['幸運スター','幸運マスに最も多く止まった','luck'],['リッチスター','コインを最も多く持っていた','coins']],out=[];
  for(const[t,d,k]of A){const m=Math.max(...P.map(p=>p[k]||0)),w=P.filter(p=>(p[k]||0)===m);if(m)out.push([t,d,w])}
  for(const[t,d,w]of out){w.forEach(p=>p.stars++);await this.ui.bonus(t,d,w);this.ui.hud()}
  const rows=P.map(p=>({p,rank:this.rank(p)})).sort((a,b)=>a.rank-b.rank);
  if(this.G.team){const T=[this.teamSum(0),this.teamSum(1)],w=Math.sign(T[0].s-T[1].s||T[0].c-T[1].c);rows.forEach(x=>x.rank=!w||(w>0)===(x.p.team===0)?1:2);rows.sort((a,b)=>a.rank-b.rank);return{rows,T,draw:!w,clear:rows.find(x=>x.p===P[0]).rank===1,bossWin:false}}
  const h=P.find(p=>p.kind==='human'),b=P[this.bossI];return{rows,clear:!!b&&this.rank(h)<this.rank(b),bossWin:!!b&&this.rank(b)===1}}
}
if(typeof module!=='undefined')module.exports={setRng,seeded,isNight,phaseLeft,Match,newGame,buildBoard,miniAuto};
