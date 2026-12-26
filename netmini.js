/* オンライン用ミニゲーム5種。全員が同じ問題を同時に遊び、相手の様子が見える。得点は整数（大きいほど良い） */
MINI_RULE.push('落雷の予告（赤い円）から逃げろ！指でなぞって移動。最後まで立っていた人の勝ち。相手の動きも見える。','指でかごを動かして流れ星を集めよう！大きな星は3点、爆弾は−3点。15秒勝負。','1から16まで順番にタッチ！いちばん早い人の勝ち。まちがえると0.5秒加算。','光った順番をおぼえてタッチ！だんだん長くなる。まちがえたら終了。','4つの宝部屋から1つ選ぶ。同じ部屋を選んだ人とは山分け！相手の考えを読め。3回勝負。');
MINI_UNIT.push(v=>(v/100).toFixed(1)+'秒',v=>v+'点',v=>(-v/100).toFixed(1)+'秒',v=>v+'回',v=>v+'点');
const ROOMS=[12,9,6,4],MINI_LIMIT=[0,0,0,0,45,35,50,75,18];

function makeNetMini({root,stage,loop,txt,box,bg,count,sfx,setTap}){
 let ptr=null;const mv=e=>{const r=root.getBoundingClientRect();ptr={x:e.clientX-r.left,y:e.clientY-r.top,d:e.type==='pointerdown'}};root.addEventListener('pointerdown',mv,true);root.addEventListener('pointermove',mv,true);
 const keys={};addEventListener('keydown',e=>{keys[e.key]=1});addEventListener('keyup',e=>{keys[e.key]=0});
 const kx=()=>(keys.ArrowRight?1:0)-(keys.ArrowLeft?1:0),ky=()=>(keys.ArrowDown?1:0)-(keys.ArrowUp?1:0);
 const circ=(x,a,b,r,c)=>{x.fillStyle=c;x.beginPath();x.arc(a,b,Math.max(0,r),0,7);x.fill()};
 const star=(x,a,b,r,c)=>{x.fillStyle=c;x.beginPath();for(let i=0;i<10;i++){const t=-Math.PI/2+i*Math.PI/5,q=i%2?r*.45:r;x.lineTo(a+Math.cos(t)*q,b+Math.sin(t)*q)}x.fill()};
 /* 上に並ぶ途中経過 */
 const strip=(C,f)=>{const{x,W}=C.S,n=C.P.length,w=Math.min(130,(W-12)/n),x0=(W-w*n)/2;C.P.forEach((p,i)=>{const a=x0+w*i;box(x,a+3,8,w-6,52,12,i===C.me?'#b3141f':'#0008');x.fillStyle=p.color;x.fillRect(a+10,54,w-20,3);x.drawImage(IMG[p.id],a+5,12,40,40);txt(x,f(i),a+w/2+20,26,17,'#ffd34a',4);txt(x,p.name.length>4?p.name.slice(0,3)+'…':p.name,a+w/2+20,45,11,'#fff')})};
 const G={
 4:async C=>{const{S,P,me,au,rnd}=C,{x,W,H}=S,B=[];for(let t=1.300;t<25;t+=.72-Math.min(.5,t*.026))B.push({t,x:.05+rnd()*.9,y:.05+rnd()*.9,r:.105+rnd()*.05});
  const A=Math.min(W-20,H-190),ax=(W-A)/2,ay=78,pos=P.map((_,i)=>({x:.5+Math.cos(i*1.57+.8)*.2,y:.5+Math.sin(i*1.57+.8)*.2,dead:0}));let end=0,T=0;ptr=null;
  const others=(t,d)=>P.forEach((p,i)=>{if(i===me)return;const v=C.peek(i),q=pos[i];let gx,gy;if(v){gx=v[0];gy=v[1];q.dead=v[2]||0}else if(C.human(i)){return}else{gx=.5+.36*Math.sin(t*.9+i*2.1);gy=.5+.36*Math.cos(t*.7+i*1.3);if(t*100>=au[i])q.dead=au[i]}if(!q.dead||v){const k=Math.min(1,d*8);q.x+=(gx-q.x)*k;q.y+=(gy-q.y)*k}});
  const draw=(d=0)=>{T+=d;others(T,d);bg(x,W,H,'#1a1440','#3c2a78');box(x,ax-5,ay-5,A+10,A+10,16,'#ffcb3d');box(x,ax,ay,A,A,12,'#4a4f86');for(let i=0;i<5;i++)for(let j=0;j<5;j++)if((i+j)%2){x.fillStyle='#ffffff12';x.fillRect(ax+A*i/5,ay+A*j/5,A/5,A/5)}
   for(const b of B){const u=T-b.t;if(u<-.95||u>.25)continue;const X=ax+b.x*A,Y=ay+b.y*A;if(u<0){circ(x,X,Y,b.r*A,'#e0392f44');circ(x,X,Y,b.r*A*(1+u/.95),'#ff5a3acc')}else{circ(x,X,Y,b.r*A,'#fff6c8');x.strokeStyle='#ffe14a';x.lineWidth=8;x.lineJoin='miter';x.beginPath();x.moveTo(X+18,ay-10);x.lineTo(X-10,Y*.5+ay*.5);x.lineTo(X+12,Y*.6+ay*.4);x.lineTo(X,Y);x.stroke()}}
   const z=A*.13;P.map((_,i)=>i).sort((a,b)=>(a===me)-(b===me)).forEach(i=>{const q=pos[i],X=ax+q.x*A,Y=ay+q.y*A;x.globalAlpha=q.dead?.25:i===me?1:.75;circ(x,X,Y+z*.42,z*.3,'#0005');x.drawImage(IMG[P[i].id],X-z/2,Y-z/2,z,z);x.globalAlpha=1;if(i===me&&!q.dead)txt(x,'▼',X,Y-z*.65,18,'#ffd34a',5)});
   strip(C,i=>pos[i].dead?(pos[i].dead/100).toFixed(1):i===me&&!end||!pos[i].dead?'無事':'')
   txt(x,`${Math.min(25,T).toFixed(1)}秒`,W/2,ay+A+32,28,'#fff',6);txt(x,end?'':'指でなぞってにげる',W/2,ay+A+64,18)};
  await count(S,()=>draw());
  await loop((d,t)=>{const q=pos[me];let dx=0,dy=0;if(kx()||ky()){dx=kx();dy=ky();const l=Math.hypot(dx,dy);dx*=.75*d/l;dy*=.75*d/l}else if(ptr){dx=(ptr.x-ax)/A-q.x;dy=(ptr.y-A*.02-ay)/A-q.y;const l=Math.hypot(dx,dy),m=.75*d;if(l>m){dx*=m/l;dy*=m/l}}
   q.x=Math.max(.04,Math.min(.96,q.x+dx));q.y=Math.max(.04,Math.min(.96,q.y+dy));T=t-d;draw(d);for(const b of B)if(t>=b.t&&t<b.t+.16&&Math.hypot(q.x-b.x,q.y-b.y)<b.r+.02){end=Math.round(t*100)}
   if(t>=25)end=2500;if(end)q.dead=end;C.live([+q.x.toFixed(3),+q.y.toFixed(3),end]);if(end){sfx(end<2500?'bad':'star');return false}});
  C.push([pos[me].x,pos[me].y,end]);return{score:end,draw}},
 5:async C=>{const{S,P,me,au,rnd}=C,{x,W,H}=S,T=15,I=[];for(let t=.3;t<T-1.200;t+=.31){const k=rnd();I.push({t,x:.07+rnd()*.86,k:k<.2?2:k<.36?1:0,d:1.700-t*.045})}
  let sc=0,bx=.5,fl='',ft=0,now=0;const cy=H*.86,oth=P.map(()=>.5);ptr=null;const F=Math.min(W,560),x0=(W-F)/2,X=u=>x0+u*F;
  const val=i=>{if(i===me)return sc;const v=C.peek(i);return v?v[0]:C.human(i)?0:Math.round(au[i]*Math.min(1,now/T))};
  const draw=(d=0)=>{ft-=d;bg(x,W,H,'#0b1150','#5b3aa0');for(let i=0;i<30;i++)circ(x,(i*97)%W,(i*61)%(H*.8),1.500,'#ffffff80');
   P.forEach((p,i)=>{if(i===me)return;const v=C.peek(i),g=v?v[1]:C.human(i)?oth[i]:.5+.35*Math.sin(now*1.3+i*2);oth[i]+=(g-oth[i])*Math.min(1,d*8);x.globalAlpha=.35;x.drawImage(IMG[p.id],X(oth[i])-24,cy-14,48,48);x.globalAlpha=1});
   for(const o of I){const u=(now-o.t)/o.d;if(u<0||u>1.150||o.hit)continue;const a=X(o.x),b=70+u*(cy-70);if(o.k===2){circ(x,a,b,17,'#111');circ(x,a-5,b-6,4,'#fff8');x.strokeStyle='#ffb03a';x.lineWidth=4;x.beginPath();x.moveTo(a+9,b-14);x.lineTo(a+17,b-26);x.stroke();circ(x,a+18,b-27,5,'#ff5a3a')}else{x.fillStyle='#ffe89433';x.fillRect(a-5,b-60,10,56);star(x,a,b,o.k?28:17,o.k?'#ff9ad0':'#ffd34a')}}
   const q=X(bx),w=F*.12;x.drawImage(IMG[P[me].id],q-28,cy-12,56,56);x.fillStyle='#8a5a2c';x.beginPath();x.moveTo(q-w,cy-14);x.lineTo(q+w,cy-14);x.lineTo(q+w*.75,cy+16);x.lineTo(q-w*.75,cy+16);x.fill();x.fillStyle='#ffcb3d';x.fillRect(q-w-3,cy-19,w*2+6,8);if(ft>0)txt(x,fl,q,cy-50,28,fl[0]==='−'?'#ff7a7a':'#ffd34a',6);
   strip(C,val);txt(x,`残り ${Math.max(0,T-now).toFixed(1)}秒`,W/2,H*.96,22,'#fff',5)};
  await count(S,()=>draw());await loop((d,t)=>{now=t;const g=kx()?bx+kx():ptr?(ptr.x-x0)/F:bx,m=2.400*d;bx=Math.max(.06,Math.min(.94,bx+Math.max(-m,Math.min(m,g-bx))));
   for(const o of I)if(!o.hit&&!o.miss&&t-o.t>=o.d){if(Math.abs(o.x-bx)<.145){o.hit=1;const v=[1,3,-3][o.k];sc=Math.max(0,sc+v);fl=(v>0?'＋':'−')+Math.abs(v);ft=.5;sfx(v<0?'bad':v>1?'good':'tap')}else o.miss=1}
   draw(d);C.live([sc,+bx.toFixed(3)]);if(t>=T)return false});C.push([sc,bx]);return{score:sc,draw}},
 6:async C=>{const{S,P,me,au,rnd}=C,{x,W,H}=S,n=[...Array(16)].map((_,i)=>i+1);for(let i=15;i>0;i--){const j=Math.floor(rnd()*(i+1));[n[i],n[j]]=[n[j],n[i]]}
  const A=Math.min(W-24,H-200,480),c=A/4,ax=(W-A)/2,ay=84;let nx=1,pen=0,T=0,bad=-1,bt=0;const val=i=>{if(i===me)return nx-1;const v=C.peek(i);return v?v[0]:C.human(i)?0:Math.min(16,Math.floor(16*T*100/-au[i]))};
  const draw=(d=0,hide)=>{bt-=d;bg(x,W,H,'#0c4a4f','#1f7c86');n.forEach((v,i)=>{const a=ax+i%4*c,b=ay+(i>>2)*c,ok=v<nx;box(x,a+4,b+4,c-8,c-8,14,bad===i&&bt>0?'#e0392f':ok?'#0004':'#fff6e2');if(!hide)txt(x,v,a+c/2,b+c/2+2,c*.44,ok?'#ffffff40':'#5c0a12')});strip(C,i=>val(i)+'／16');txt(x,nx>16?'完成！':hide?'準備はいい？':`次は ${nx}`,W/2,ay+A+30,26,'#ffd34a',6);txt(x,`${(T+pen).toFixed(1)}秒`,W/2,ay+A+62,20)};
  await count(S,()=>draw(0,true));const t0=performance.now();setTap(()=>{if(!ptr)return;const a=Math.floor((ptr.x-ax)/c),b=Math.floor((ptr.y-ay)/c);if(a<0||a>3||b<0||b>3)return;const i=b*4+a;if(n[i]<nx)return;if(n[i]===nx){nx++;sfx(nx>16?'star':'tap')}else{pen+=.5;bad=i;bt=.3;sfx('bad')}});
  await loop((d,t)=>{T=t;draw(d);C.live([nx-1]);if(nx>16||t+pen>=35)return false});setTap(null);C.push([nx-1]);return{score:nx>16?-Math.round((T+pen)*100):-3500-(16-nx)*10,draw}},
 7:async C=>{const{S,P,me,au,rnd}=C,{x,W,H}=S,q=Array.from({length:8},()=>Math.floor(rnd()*4)),col=['#e6344a','#2f8fe0','#2fae5a','#f2b01e'],nm=['赤','青','緑','黄'];let sc=0,T=0,lit=-1,lt=0,msg='よく見て！',tapi=-1;
  const A=Math.min(W-24,H-190,440),c=A/2,ax=(W-A)/2,ay=96,val=i=>{if(i===me)return sc;const v=C.peek(i);return v?v[0]:C.human(i)?0:Math.round(au[i]*Math.min(1,T/40))};
  const draw=(d=0)=>{lt-=d;T+=d;if(lt<=0)lit=-1;bg(x,W,H,'#22103c','#5a2a6e');col.forEach((k,i)=>{const a=ax+i%2*c,b=ay+(i>>1)*c,on=lit===i;if(on)box(x,a,b,c,c,28,'#fff');x.globalAlpha=on?1:.55;box(x,a+7,b+7,c-14,c-14,24,k);x.globalAlpha=1;txt(x,nm[i],a+c/2,b+c/2,c*.3,on?'#fff':'#ffffff90',on?8:0)});strip(C,i=>val(i));txt(x,msg,W/2,ay+A+34,26,'#ffd34a',6)};
  const pause=s=>loop((d,t)=>{draw(d);return t<s?undefined:false});await count(S,()=>draw());let ok=true;
  for(let len=3;len<=8&&ok&&T<45;len++){msg=`${len}つ光る。よく見て！`;await pause(.6);for(let i=0;i<len;i++){lit=q[i];lt=.38;tone7(q[i]);await pause(.52)}
   msg='同じ順にタッチ！';let k=0;const e0=T;setTap(()=>{if(!ptr)return;const a=Math.floor((ptr.x-ax)/c),b=Math.floor((ptr.y-ay)/c);if(a<0||a>1||b<0||b>1)return;const i=b*2+a;lit=i;lt=.2;if(q[k]===i){k++;sc++;tone7(i)}else{ok=false;sfx('bad')}});
   await loop((d)=>{draw(d);C.live([sc]);if(T-e0>4+len*1.200)ok=false;if(!ok||k>=len)return false});setTap(null);msg=ok?'せいかい！':'ざんねん！';if(ok)sfx('good');await pause(.7)}
  C.push([sc]);return{score:sc,draw}}};
 const tone7=i=>sfx(['tick','tap','go','hop'][i]);
 /* 読み合い：全員の選択がそろってから公開する */
 async function rooms(C,all){const{P,me,rnd}=C,sum=P.map(()=>0);
  for(let n=0;n<3;n++){const com=P.map(()=>{let r=rnd()*31;return ROOMS.findIndex(v=>(r-=v)<0)}),q=all(MINI_LIMIT[8]);let mine=-1;
   if(!C.fast()){root.innerHTML=`<div class="mcard rm"><p class="fmt">${n+1}／3回目</p><h2>どの部屋に入る？</h2><div class="rms">${ROOMS.map((v,i)=>`<button ${me<0?'disabled':''} data-i="${i}"><b>${v}</b>点の部屋<span></span></button>`).join('')}</div><p class="st" role="status">${me<0?'観戦中':'同じ部屋に入った人とは山分け！'}</p><div class="tot">${P.map((p,i)=>`<span>${port(p.id)}<b>${sum[i]}</b></span>`).join('')}</div></div>`;
    const bs=[...root.querySelectorAll('button')];bs.forEach((b,i)=>b.onclick=()=>{if(mine>=0)return;mine=i;sfx('tap');bs.forEach(y=>{y.disabled=true;y.classList.toggle('pk',y===b)});root.querySelector('.st').textContent='ほかの人を待っています…';q.submit(i)})}
   const v=await q.done,ch=P.map((_,i)=>v[i]!==undefined&&v[i]!=='*'&&ROOMS[+v[i]]?+v[i]:com[i]);P.forEach((_,i)=>sum[i]+=Math.floor(ROOMS[ch[i]]/ch.filter(c=>c===ch[i]).length));
   if(!C.fast()&&root.querySelector('.rms')){sfx('star');[...root.querySelectorAll('.rms button')].forEach((b,i)=>{const w=ch.map((c,j)=>c===i?j:-1).filter(j=>j>=0);b.disabled=true;b.classList.toggle('pk',w.length>0);b.querySelector('span').innerHTML=w.map(j=>port(P[j].id)).join('')+(w.length?`<em>${w.length>1?'山分け ':''}＋${Math.floor(ROOMS[i]/w.length)}</em>`:'')});[...root.querySelectorAll('.tot b')].forEach((b,i)=>b.textContent=sum[i]);root.querySelector('.st').textContent=n<2?'次の回へ':'結果発表！';await loop((d,t)=>t<3.200?undefined:false)}}
  return sum}
 /* C:{g,P,me,au,seed,title,sides,note,all(sec),human(i),peek(k,i),live(k,v),fast()} */
 return async C=>{const{g,P,me,au}=C,show=!C.fast();if(show){root.hidden=false;const mem=l=>l.map(p=>`<span>${port(p.id)}<b>${p.name}</b></span>`).join('');
   root.innerHTML=`<div class="mcard"><p class="fmt">${C.title}</p><h2>${MINI_NAMES[g]}</h2><div class="mt">${C.sides?`<div class="tb">${mem(C.sides[0])}</div><i>VS</i><div class="tr">${mem(C.sides[1])}</div>`:P.length===2?`<div class="tb">${mem([P[0]])}</div><i>VS</i><div class="tr">${mem([P[1]])}</div>`:`<div>${mem(P)}</div>`}</div><p>${MINI_RULE[g]}</p>${C.note?`<p><b>${C.note}</b></p>`:''}${me<0?'<p class="st">この対決は観戦します</p>':'<button class="pri">準備OK</button><p class="st">そろったら同時に始まる</p>'}</div>`}
  const r=C.all(NET.ready);if(show&&me>=0){const b=root.querySelector('button');let ok=0;const go=()=>{if(ok)return;ok=1;b.disabled=true;b.textContent='ほかの人を待っています…';r.submit(1)};b.onclick=()=>{sfx('tap');go()};loop((d,t)=>ok?false:t<9?undefined:(go(),false))}
  await r.done;C.rnd=seeded(C.seed);let out;
  if(g===8)out=await rooms(C,C.all);
  else{const s=C.all(MINI_LIMIT[g]);let v=s.known?await s.done:null;s.done.then(x=>v=x);
   if(!v){root.hidden=false;const pk=C.peek,lv=C.live;C.peek=i=>i===me||!C.human(i)?null:pk(s.key[i],i);C.live=a=>{C.last=a;lv(s.key[me],a)};C.push=a=>{C.last=a;C.keep=true};
    if(me>=0){C.S=stage();const e=await G[g](C);s.submit(e.score);await loop((d,t)=>{if(v&&t>.5)return false;C.live(C.last);if(!v)e.draw(d);else return;const{x,W,H}=C.S;box(x,W/2-150,H-58,300,48,14,'#1a080cf0');txt(x,'ほかの人を待っています…',W/2,H-34,20,'#ffd34a')})}
    else{C.S=stage();await loop((d,t)=>{if(v)return false;const{x,W,H}=C.S;bg(x,W,H,'#2a0a10','#7d1019');txt(x,'観戦中',W/2,H*.2,34,'#ffd34a',6);txt(x,MINI_NAMES[g],W/2,H*.27,20);P.forEach((p,i)=>{const q=Math.min(110,W*.28),a=W/2+(i-(P.length-1)/2)*(q+30);x.drawImage(IMG[p.id],a-q/2,H*.4+Math.sin(t*5+i*2)*8,q,q);txt(x,p.name,a,H*.4+q+24,18)})})}
    root.hidden=true;root.innerHTML=''}
   v??=await s.done;out=P.map((_,i)=>v[i]!==undefined&&v[i]!=='*'?+v[i]:au[i])}
  root.hidden=true;root.innerHTML='';return out}}
